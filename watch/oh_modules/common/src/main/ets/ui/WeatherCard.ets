import { TemperatureUnit, MaterialTier } from '../models/Settings';
import { Tokens } from './DesignTokens';
import { MaterialUtil } from './MaterialUtil';
import { GradientText } from './GradientText';
import { wmoIconKey } from '../models/WmoCode';
import { GestureStage, HeroInteractionState, GestureMapper } from './HeroInteraction';

/**
 * Hero 天气卡（apple-design × 卷云·气象拟真 × 沉浸光感交互层）。
 * - 字号层级：地点(17 Medium) → 大温度(84 Light) → 现象(16) → 高低温/体感(13)；
 * - 材质：内容面 lighter 半透明；深色模式自动换深色半透明；
 * - 交互：光随指动（径向光斑跟随触点）+ 有限非线性形变 + 回弹，
 *   状态计算全部委托给 HeroInteractionState / GestureMapper，本组件只消费。
 */
@ComponentV2
export struct WeatherCard {
  @Param temperature: number = 0;
  @Param unit: TemperatureUnit = TemperatureUnit.CELSIUS;
  @Param condition: string = '';
  @Param locationName: ResourceStr = '';
  @Param updatedAt: string = '';
  @Param weatherCode: number = 0;
  @Param isDay: boolean = true;
  @Param materialTier: MaterialTier = MaterialTier.AUTO;
  @Param high: number = -999;
  @Param low: number = -999;
  @Param apparent: number = -999;
  @Param dark: boolean = false;

  @Local interaction: HeroInteractionState = new HeroInteractionState();
  @Local cardWidth: number = 1;
  @Local cardHeight: number = 1;

  private stage: GestureStage = GestureStage.IDLE;
  private startY: number = 0;
  private returnTimer: number = -1;
  // 16ms 帧节流：Move 高频事件先缓存，按帧节奏合并成一次状态更新。
  private pendingDistance: number = 0;
  private pendingX: number = 0;
  private pendingY: number = 0;
  private frameTimer: number = -1;

  private convert(v: number): number {
    return this.unit === TemperatureUnit.FAHRENHEIT ? Math.round(v * 9 / 5 + 32) : Math.round(v);
  }

  private tempText(): string {
    return `${this.convert(this.temperature)}°`;
  }

  private iconResource(): Resource {
    return $r('common.media.' + wmoIconKey(this.weatherCode, this.isDay));
  }

  /**
   * 字色按主题深浅（dark）取，保证在卡片背景上始终可读；
   * isDay 只决定天气图标氛围，不决定数字颜色。
   * GradientText 取首色作实心字色：浅色主题=品牌蓝，深色主题=暖白。
   */
  private tempGradient(): ResourceColor[] {
    return this.dark ? ['#FFFFFF', '#9FC0FF'] : ['#2F6FED', '#111417'];
  }

  /** 光线勾勒：细描边。 */
  private edgeColor(): ResourceColor {
    return this.dark ? '#33FFFFFF' : '#1F2E7CF6';
  }

  /** 光斑中心色：随形变量增强亮度，两位 hex alpha 避免频繁构造对象。 */
  private glowCenterColor(): string {
    const alpha: number = Math.round((0.10 + this.interaction.deformRatio * 0.18) * 255);
    const hex: string = alpha.toString(16).padStart(2, '0');
    return this.dark ? `#${hex}FFFFFF` : `#${hex}2E7CF6`;
  }

  private clearReturnTimer(): void {
    if (this.returnTimer >= 0) {
      clearTimeout(this.returnTimer);
      this.returnTimer = -1;
    }
  }

  private clearFrameTimer(): void {
    if (this.frameTimer >= 0) {
      clearTimeout(this.frameTimer);
      this.frameTimer = -1;
    }
  }

  /** 缓存本帧触点，16ms 内多次 Move 合并成一次 apply，降低 build 重跑频率。 */
  private scheduleGestureUpdate(distance: number, x: number, y: number): void {
    this.pendingDistance = distance;
    this.pendingX = x;
    this.pendingY = y;
    if (this.frameTimer >= 0) {
      return;
    }
    this.frameTimer = setTimeout(() => {
      this.frameTimer = -1;
      const ratio: number = GestureMapper.mapDeform(this.pendingDistance);
      const lightX: number = GestureMapper.normalize(this.pendingX, this.cardWidth);
      const lightY: number = GestureMapper.normalize(this.pendingY, this.cardHeight);
      this.interaction.apply(
        1 + ratio * 0.018,
        1 - ratio * 0.012,
        this.pendingDistance * 0.22,
        lightX,
        lightY,
        ratio
      );
    }, 16);
  }

  /** 手指抬起 → 形变与光点按不同节奏收拢（统一 animateTo 320ms Friction）。 */
  private resetInteraction(): void {
    const uiContext: UIContext | undefined = this.getUIContext();
    if (uiContext) {
      uiContext.animateTo({ duration: 320, curve: Curve.Friction }, () => {
        this.interaction.reset();
      });
    } else {
      this.interaction.reset();
    }
  }

  /** 四态状态机：回弹中忽略新按压，避免快速连点打断上一轮回弹。 */
  private handleTouch(event: TouchEvent): void {
    switch (event.type) {
      case TouchType.Down: {
        if (this.stage === GestureStage.RETURNING || event.touches.length === 0) {
          break;
        }
        this.stage = GestureStage.PRESSED;
        this.startY = event.touches[0].windowY;
        break;
      }
      case TouchType.Move: {
        if ((this.stage !== GestureStage.PRESSED && this.stage !== GestureStage.DRAGGING)
          || event.touches.length === 0) {
          break;
        }
        this.stage = GestureStage.DRAGGING;
        const distance: number = event.touches[0].windowY - this.startY;
        this.scheduleGestureUpdate(distance, event.touches[0].x, event.touches[0].y);
        break;
      }
      case TouchType.Up:
      case TouchType.Cancel: {
        if (this.stage !== GestureStage.PRESSED && this.stage !== GestureStage.DRAGGING) {
          break;
        }
        this.stage = GestureStage.RETURNING;
        this.clearFrameTimer();
        this.resetInteraction();
        this.clearReturnTimer();
        this.returnTimer = setTimeout(() => {
          this.stage = GestureStage.IDLE;
          this.returnTimer = -1;
        }, 320);
        break;
      }
      default:
        break;
    }
  }

  aboutToDisappear(): void {
    this.clearReturnTimer();
    this.clearFrameTimer();
  }

  build() {
    Stack() {
      Column({ space: 2 }) {
        Text(this.locationName)
          .fontSize(Tokens.FONT_HEADLINE)
          .fontWeight(FontWeight.Medium)
          .fontColor(Tokens.ink(this.dark))
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })

        Row({ space: 12 }) {
          Image(this.iconResource())
            .width(48)
            .height(48)
            .fillColor(this.dark ? '#9FC0FF' : '#2F6FED')
          GradientText({
            text: this.tempText(),
            fontSize: Tokens.FONT_DISPLAY,
            fontWeight: FontWeight.Lighter,
            colors: this.tempGradient()
          })
        }
        .alignItems(VerticalAlign.Center)
        .margin({ top: 4 })

        Text(this.condition)
          .fontSize(Tokens.FONT_BODY + 1)
          .fontColor(Tokens.subInk(this.dark))
          .letterSpacing(0.3)

        if (this.high > -900 && this.low > -900) {
          Row({ space: 12 }) {
            Text(`↑ ${this.convert(this.high)}°`).fontSize(Tokens.FONT_CAPTION + 1).fontColor(Tokens.subInk(this.dark))
            Text(`↓ ${this.convert(this.low)}°`).fontSize(Tokens.FONT_CAPTION + 1).fontColor(Tokens.subInk(this.dark))
            if (this.apparent > -900) {
              Text(`｜ ${this.convert(this.apparent)}°`).fontSize(Tokens.FONT_CAPTION + 1).fontColor(Tokens.subInk(this.dark))
            }
          }
          .margin({ top: 10 })
        }

        if (this.updatedAt.length > 0) {
          Text(this.updatedAt)
            .fontSize(11)
            .fontColor(Tokens.subInk(this.dark))
            .margin({ top: 8 })
        }
      }
      .width('100%')
      .padding({ top: 26, bottom: 26, left: 20, right: 20 })
    }
    .width('100%')
    .backgroundColor(Tokens.cardBg(this.dark))
    .radialGradient({
      center: [`${this.interaction.lightX * 100}%`, `${this.interaction.lightY * 100}%`],
      radius: '85%',
      colors: [[this.glowCenterColor(), 0.0], ['#00000000', 1.0]]
    })
    .backgroundBlurStyle(MaterialUtil.cardBlurStyle(this.materialTier))
    .borderRadius(Tokens.RADIUS_XL)
    .border({ width: 1, color: this.edgeColor() })
    .scale({ x: this.interaction.scaleX, y: this.interaction.scaleY })
    .translate({ y: this.interaction.translateY })
    .onTouch((event: TouchEvent) => {
      this.handleTouch(event);
    })
    .onAreaChange((oldValue: Area, newValue: Area) => {
      this.cardWidth = Number(newValue.width);
      this.cardHeight = Number(newValue.height);
    })
    .accessibilityGroup(true)
    .accessibilityText(`${this.tempText()} ${this.condition}`)
  }
}
