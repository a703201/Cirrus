/**
 * 温度文本（P1-4, docs/13 §4.4/§10, docs/11 §5）.
 *
 * ⚠️ 历史实现用 `Text.shaderStyle(LinearGradientStyle)` 给数字做渐变填充，
 * 但该 API 20+ 新特性在 API 26 真机上渲染异常——数字只剩空心描边、无填充。
 * 依据「关掉特效仍可用」的可读性原则，改用稳定的单色 `fontColor`：
 * 取 colors 首色为主色，数字始终实心可读；渐变氛围由卡片背景光晕承载。
 */
@ComponentV2
export struct GradientText {
  @Param text: string = '';
  @Param fontSize: number = 72;
  @Param fontWeight: FontWeight = FontWeight.Lighter;
  @Param colors: ResourceColor[] = ['#F59E0B', '#3B82F6'];
  @Param flip: boolean = true;

  // 翻牌 transition 复用同一实例，避免 build 重跑时反复 new 卡在 blur 中间态。
  private flipTransition: NumericTextTransition = new NumericTextTransition({ enableBlur: true });

  /** 主色 = colors 首色；单色实心填充，规避 shaderStyle 真机描边 bug。 */
  private inkColor(): ResourceColor {
    return this.colors.length > 0 ? this.colors[0] : '#111417';
  }

  build() {
    Text(this.text)
      .fontSize(this.fontSize)
      .fontWeight(this.fontWeight)
      .fontColor(this.inkColor())
      .contentTransition(this.flip ? this.flipTransition : undefined)
  }
}