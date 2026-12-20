import { LocationInfo, locationSubtitle, locationTitle, Tokens } from 'common';
import { appStore } from '../../store/AppStore';
import { themeModel } from '../../store/ThemeModel';

/**
 * 位置管理页（重构）。
 * - 普通形态：作为设置入口打开的**二级页**（需求 5），共享元素转场 `geo-locations`（需求 6）；
 * - 紧凑形态：大屏主从布局的侧栏（`compact = true`）。
 * 视觉：分组卡片 + 选中态描边 + 明确可点击行；颜色走 Tokens（夜间可读）。
 */
@ComponentV2
export struct LocationsPage {
  @Local query: string = '';
  @Param compact: boolean = false;
  @Local searched: boolean = false;
  @Local operationError: boolean = false;
  @Local busy: boolean = false;
  @Local pendingDelete: string = '';
  @Local editingId: string = '';
  @Local editedName: string = '';
  private searchTimer: number = -1;

  aboutToDisappear(): void {
    if (this.searchTimer >= 0) { clearTimeout(this.searchTimer); }
    appStore.clearSearch();
  }

  private scheduleSearch(query: string): void {
    if (this.searchTimer >= 0) { clearTimeout(this.searchTimer); }
    appStore.clearSearch();
    this.searched = false;
    if (query.trim().length === 0) { return; }
    this.searchTimer = setTimeout(() => { this.runSearch(); }, 300);
  }

  private async runSearch(): Promise<void> {
    if (this.searchTimer >= 0) { clearTimeout(this.searchTimer); this.searchTimer = -1; }
    await appStore.searchLocations(this.query);
    this.searched = this.query.trim().length > 0;
  }

  private async perform(action: () => Promise<void>): Promise<void> {
    if (this.busy) { return; }
    this.busy = true;
    this.operationError = false;
    try { await action(); } catch (_) { this.operationError = true; }
    finally { this.busy = false; }
  }

  private dark(): boolean {
    return themeModel.resolveDark();
  }

  private displayName(loc: LocationInfo): ResourceStr {
    return loc.name.length > 0 ? locationTitle(loc) : $r('app.string.current_location');
  }

  build() {
    Column({ space: 14 }) {

      Row({ space: 8 }) {
        TextInput({ placeholder: $r('app.string.location_search'), text: this.query })
          .onChange((v: string) => {
            this.query = v;
            this.scheduleSearch(v);
          })
          .onSubmit(() => {
            this.runSearch();
          })
          .layoutWeight(1)
          .backgroundColor(Tokens.cardBg(this.dark()))
          .borderRadius(Tokens.RADIUS_MD)
        Button($r('app.string.action_search'))
          .constraintSize({ minHeight: Tokens.TOUCH_TARGET })
          .borderRadius(Tokens.RADIUS_MD)
          .backgroundColor(Tokens.accent(this.dark()))
          .onClick(() => {
            this.runSearch();
          })
      }
      .width('100%')

      Button($r('app.string.action_locate'))
        .width('100%')
        .constraintSize({ minHeight: Tokens.TOUCH_TARGET })
        .enabled(!appStore.locating && !this.busy)
        .borderRadius(Tokens.RADIUS_MD)
        .backgroundColor(Tokens.cardBg(this.dark()))
        .fontColor(Tokens.accent(this.dark()))
        .onClick(() => {
          this.perform(() => appStore.useCurrentLocation());
        })

      if (this.operationError || appStore.locationError.length > 0) {
        Text($r('app.string.location_failed')).fontSize(Tokens.FONT_CAPTION)
          .fontColor(Tokens.danger(this.dark())).width('100%')
      }
      if (appStore.searchError) {
        Text($r('app.string.search_failed')).fontSize(Tokens.FONT_BODY).fontColor(Tokens.danger(this.dark()))
      }
      if (appStore.searching) {
        Text($r('app.string.msg_loading')).fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark()))
      }
      if (this.searched && !appStore.searching && !appStore.searchError && appStore.searchResults.length === 0) {
        Text($r('app.string.search_empty')).fontSize(Tokens.FONT_BODY).fontColor(Tokens.subInk(this.dark()))
      }

      if (appStore.searchResults.length > 0) {
        Text($r('app.string.action_search'))
          .fontSize(Tokens.FONT_CAPTION)
          .fontColor(Tokens.sectionTitle(this.dark()))
          .letterSpacing(0.4)
          .width('100%')
        List({ space: 8 }) {
          Repeat<LocationInfo>(appStore.searchResults)
            .each((ri: RepeatItem<LocationInfo>) => {
              ListItem() {
                Row() {
                  Column({ space: 2 }) {
                    Text(locationTitle(ri.item))
                      .fontSize(Tokens.FONT_BODY)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(Tokens.ink(this.dark()))
                    if (locationSubtitle(ri.item).length > 0) {
                      Text(locationSubtitle(ri.item))
                        .fontSize(Tokens.FONT_CAPTION)
                        .fontColor(Tokens.subInk(this.dark()))
                    }
                  }
                  .layoutWeight(1)
                  .alignItems(HorizontalAlign.Start)
                  Button($r('app.string.action_add'))
                    .fontSize(Tokens.FONT_CAPTION)
                    .constraintSize({ minHeight: Tokens.TOUCH_TARGET })
                    .enabled(!this.busy)
                    .borderRadius(Tokens.RADIUS_SM)
                    .backgroundColor(Tokens.accent(this.dark()))
                    .onClick(() => {
                      this.perform(() => appStore.addLocation(ri.item));
                    })
                }
                .width('100%')
                .padding(14)
                .backgroundColor(Tokens.cardBg(this.dark()))
                .borderRadius(Tokens.RADIUS_MD)
              }
            })
            .key((l: LocationInfo) => l.id)
        }
        .width('100%')
        .constraintSize({ maxHeight: 240 })
        .scrollBar(BarState.Off)
      }

      Text($r('app.string.label_saved_cities'))
        .fontSize(Tokens.FONT_CAPTION).fontColor(Tokens.subInk(this.dark())).width('100%')
      List({ space: 8 }) {
        Repeat<LocationInfo>(appStore.locations)
          .each((ri: RepeatItem<LocationInfo>) => {
            ListItem() {
              Row() {
                Column({ space: 2 }) {
                  Text(this.displayName(ri.item))
                    .fontSize(Tokens.FONT_BODY)
                    .fontWeight(FontWeight.Medium)
                    .fontColor(Tokens.ink(this.dark()))
                  if (locationSubtitle(ri.item).length > 0) {
                    Text(locationSubtitle(ri.item))
                      .fontSize(Tokens.FONT_CAPTION)
                      .fontColor(Tokens.subInk(this.dark()))
                  }
                  if (ri.item.id === appStore.defaultId) {
                    Text($r('app.string.label_default'))
                      .fontSize(Tokens.FONT_CAPTION)
                      .fontColor(Tokens.accent(this.dark()))
                  }
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Start)
                .constraintSize({ minHeight: Tokens.TOUCH_TARGET })
                .accessibilityGroup(true)
                .accessibilitySelected(ri.item.id === appStore.currentId)
                .focusable(true)
                .onClick(() => { appStore.selectLocation(ri.item.id); })
                Button($r('app.string.action_edit'))
                .constraintSize({ minWidth: Tokens.TOUCH_TARGET, minHeight: Tokens.TOUCH_TARGET })
                .buttonStyle(ButtonStyleMode.TEXTUAL)
                .enabled(!this.busy)
                .bindMenu([
                  { value: $r('app.string.action_rename'), action: () => {
                    this.pendingDelete = ''; this.editingId = ri.item.id; this.editedName = ri.item.name;
                  } },
                  { value: $r('app.string.action_move_up'), action: () => {
                    this.perform(() => appStore.moveLocation(ri.item.id, -1));
                  } },
                  { value: $r('app.string.action_move_down'), action: () => {
                    this.perform(() => appStore.moveLocation(ri.item.id, 1));
                  } },
                  { value: $r('app.string.action_set_default'), action: () => {
                    this.perform(() => appStore.setDefaultLocation(ri.item.id));
                  } },
                  { value: $r('app.string.action_delete'), action: () => {
                    this.editingId = ''; this.pendingDelete = ri.item.id;
                  } }
                ])

              }
              .width('100%')
              .padding(14)
              .backgroundColor(Tokens.cardBg(this.dark()))
              .borderRadius(Tokens.RADIUS_MD)
              .borderWidth(ri.item.id === appStore.currentId ? 1.5 : 0)
              .borderColor(Tokens.accent(this.dark()))
            }
          })
          .key((l: LocationInfo) => l.id)
      }
      .layoutWeight(1)
      .width('100%')
      .scrollBar(BarState.Off)
      if (this.pendingDelete.length > 0) {
        Column({ space: 8 }) {
          Text(appStore.locations.find((loc: LocationInfo): boolean => loc.id === this.pendingDelete)?.name ||
            $r('app.string.current_location')).fontSize(Tokens.FONT_HEADLINE).fontColor(Tokens.ink(this.dark()))
          Button($r('app.string.action_cancel')).enabled(!this.busy).constraintSize({ minHeight: Tokens.TOUCH_TARGET })
            .onClick(() => { this.pendingDelete = ''; })
          Button($r('app.string.action_confirm_delete')).enabled(!this.busy)
            .backgroundColor('#B3261E').fontColor(Color.White).constraintSize({ minHeight: Tokens.TOUCH_TARGET })
            .onClick(() => {
              this.perform(async () => {
                await appStore.removeLocation(this.pendingDelete);
                this.pendingDelete = '';
              });
            })
        }.width('100%').padding(12).backgroundColor(Tokens.cardBg(this.dark())).borderRadius(Tokens.RADIUS_MD)
      } else if (this.editingId.length > 0) {
        Column({ space: 8 }) {
          TextInput({ text: this.editedName, placeholder: $r('app.string.action_rename') })
            .maxLength(60)
            .onChange((text: string) => { this.editedName = text; })
          Row({ space: 8 }) {
            Button($r('app.string.action_cancel')).layoutWeight(1)
              .onClick(() => { this.editingId = ''; })
            Button($r('app.string.action_save')).layoutWeight(1)
              .enabled(!this.busy && this.editedName.trim().length > 0)
              .onClick(() => {
                this.perform(async () => {
                  await appStore.renameLocation(this.editingId, this.editedName);
                  this.editingId = '';
                });
              })
          }
        }
        .padding(16).backgroundColor(Tokens.cardBg(this.dark())).borderRadius(Tokens.RADIUS_MD)
      }
    }
    .padding({ top: 12, left: 16, right: 16, bottom: 24 })
    .width('100%')
    .height('100%')
    .alignItems(HorizontalAlign.Start)
    .geometryTransition('geo-locations')
  }
}
