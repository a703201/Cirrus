/**
 * 主天气卡的手势交互状态与映射（P0 交互层）。
 * 设计要点：手势怎么算、形变怎么映射、回弹怎么走，全部收敛在这里，
 * WeatherCard 只负责展示这份状态 —— 调形变幅度不必改天气业务代码。
 */
/** 手势生命周期状态机：按下 → 拖动 → 回弹 → 空闲。 */
export enum GestureStage {
    IDLE = "IDLE",
    PRESSED = "PRESSED",
    DRAGGING = "DRAGGING",
    RETURNING = "RETURNING"
}
/** 一份可观测的交互快照；每个字段都是 @Trace，赋值即驱动组件刷新。 */
@ObservedV2
export class HeroInteractionState {
    @Trace
    scaleX: number = 1;
    @Trace
    scaleY: number = 1;
    @Trace
    translateY: number = 0;
    @Trace
    lightX: number = 0.5;
    @Trace
    lightY: number = 0.38;
    @Trace
    deformRatio: number = 0;
    /** 一次性把全部参数送回默认值（回弹动画由调用方用 animateTo 包裹）。 */
    reset(): void {
        this.scaleX = 1;
        this.scaleY = 1;
        this.translateY = 0;
        this.lightX = 0.5;
        this.lightY = 0.38;
        this.deformRatio = 0;
    }
    /** 用一组新值整体覆盖（拖动过程中调用）。 */
    apply(scaleX: number, scaleY: number, translateY: number, lightX: number, lightY: number, deformRatio: number): void {
        this.scaleX = scaleX;
        this.scaleY = scaleY;
        this.translateY = translateY;
        this.lightX = lightX;
        this.lightY = lightY;
        this.deformRatio = deformRatio;
    }
}
/** 纯函数映射：位移 → 形变、坐标 → 归一化光点。无 UI 依赖，便于单独调参。 */
export class GestureMapper {
    /** 形变饱和距离（vp）。超过后不再增长，避免卡片被拉走。 */
    static readonly MAX_DISTANCE: number = 220;
    /** 三次缓出：越接近边界增长越慢，前半段响应明显、后半段逐渐变沉。 */
    static mapDeform(distance: number): number {
        const normalized: number = Math.min(Math.abs(distance) / GestureMapper.MAX_DISTANCE, 1);
        return 1 - Math.pow(1 - normalized, 3);
    }
    /** 把任意值夹到 [min, max]。 */
    static clamp(value: number, min: number, max: number): number {
        return Math.min(Math.max(value, min), max);
    }
    /** 把触点坐标归一化到 0~1，用于光点位置。 */
    static normalize(value: number, size: number): number {
        if (size <= 0) {
            return 0.5;
        }
        return GestureMapper.clamp(value / size, 0, 1);
    }
}
