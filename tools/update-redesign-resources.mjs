import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const locales = ['zh_CN', 'en_US', 'fr_FR', 'ja_JP', 'ko_KR', 'es_ES', 'de_DE'];
const rows = [
  ['qweather_v1_setup', ['和风天气配置', 'QWeather setup', 'Configurer QWeather', 'QWeather の設定', 'QWeather 설정', 'Configurar QWeather', 'QWeather einrichten']],
  ['qweather_v1_desc', ['填写和风控制台提供的 API Host 和短期 JWT。验证成功后启用此天气源。', 'Enter the API Host and short-lived JWT from your QWeather console. This source is enabled after verification.', 'Saisissez le domaine API et le JWT temporaire de la console QWeather. La source sera activée après vérification.', 'QWeather コンソールの API Host と短期 JWT を入力してください。確認後にこのデータソースを有効にします。', 'QWeather 콘솔의 API Host와 단기 JWT를 입력하세요. 확인 후 이 데이터 소스가 활성화됩니다.', 'Introduce el API Host y el JWT temporal de la consola de QWeather. La fuente se activa tras la verificación.', 'API-Host und kurzlebiges JWT aus der QWeather-Konsole eingeben. Nach der Prüfung wird die Quelle aktiviert.']],
  ['qweather_host_label', ['API Host', 'API Host', 'Domaine API', 'API Host', 'API Host', 'API Host', 'API-Host']],
  ['qweather_token_label', ['访问令牌 JWT', 'JWT access token', 'Jeton JWT', 'JWT アクセストークン', 'JWT 액세스 토큰', 'Token de acceso JWT', 'JWT-Zugriffstoken']],
  ['qweather_host_hint', Array(7).fill('your-host.qweatherapi.com')],
  ['qweather_token_hint', ['粘贴短期 JWT', 'Paste a short-lived JWT', 'Coller un JWT temporaire', '短期 JWT を貼り付け', '단기 JWT 붙여넣기', 'Pega un JWT temporal', 'Kurzlebiges JWT einfügen']],
  ['qweather_host_invalid', ['请输入有效的和风 API Host，不含协议或路径', 'Enter a valid QWeather API Host without a protocol or path', 'Saisissez un domaine API QWeather valide, sans protocole ni chemin', 'プロトコルやパスを含まない有効な API Host を入力してください', '프로토콜이나 경로 없이 유효한 QWeather API Host를 입력하세요', 'Introduce un API Host de QWeather válido, sin protocolo ni ruta', 'Gültigen QWeather-API-Host ohne Protokoll oder Pfad eingeben']],
  ['qweather_token_empty', ['请填写访问令牌', 'Enter an access token', 'Saisissez un jeton', 'アクセストークンを入力してください', '액세스 토큰을 입력하세요', 'Introduce un token de acceso', 'Zugriffstoken eingeben']],
  ['qweather_token_invalid', ['令牌格式无效或尚未生效，请重新生成', 'The token is malformed or not yet valid. Generate a new token.', 'Le jeton est incorrect ou pas encore valide. Générez-en un autre.', 'トークンが無効か有効期間前です。再生成してください。', '토큰 형식이 잘못되었거나 아직 유효하지 않습니다. 새로 생성하세요.', 'El token tiene un formato incorrecto o aún no es válido. Genera uno nuevo.', 'Token ist ungültig oder noch nicht gültig. Bitte neu erstellen.']],
  ['qweather_token_expired', ['令牌已过期，请生成新令牌并重新验证', 'The token has expired. Generate a new token and verify again.', 'Le jeton a expiré. Générez-en un autre et vérifiez à nouveau.', 'トークンの有効期限が切れています。再生成して確認してください。', '토큰이 만료되었습니다. 새로 생성한 후 다시 확인하세요.', 'El token ha caducado. Genera uno nuevo y vuelve a verificar.', 'Token ist abgelaufen. Bitte neu erstellen und erneut prüfen.']],
  ['qweather_security_hint', ['凭据受本机 Asset Store 保护，不参与跨设备同步。短期令牌到期后需要手动更新，应用不会保存签名私钥。', 'Credentials are protected by local Asset Store and excluded from device sync. Renew expired tokens manually. Signing private keys are never stored.', 'Les identifiants sont protégés par Asset Store local et exclus de la synchronisation. Renouvelez les jetons expirés. Aucune clé privée de signature n’est stockée.', '認証情報は端末の Asset Store で保護され、同期されません。期限切れ時は更新が必要です。署名用秘密鍵は保存しません。', '자격 증명은 로컬 Asset Store로 보호되며 기기 간 동기화되지 않습니다. 만료된 토큰은 직접 갱신하세요. 서명 개인 키는 저장하지 않습니다.', 'Las credenciales se protegen con Asset Store local y no se sincronizan. Renueva los tokens caducados. No se almacenan claves privadas de firma.', 'Zugangsdaten sind im lokalen Asset Store geschützt und werden nicht synchronisiert. Abgelaufene Tokens manuell erneuern. Private Signaturschlüssel werden nie gespeichert.']],
  ['qweather_verifying', ['正在验证并保存…', 'Verifying and saving…', 'Vérification et enregistrement…', '確認して保存中…', '확인 및 저장 중…', 'Verificando y guardando…', 'Wird geprüft und gespeichert…']],
  ['qweather_v1_saved', ['凭据已保存，和风天气已启用', 'Credentials saved. QWeather enabled.', 'Identifiants enregistrés. QWeather activé.', '保存しました。QWeather を有効にしました。', '저장했습니다. QWeather가 활성화되었습니다.', 'Credenciales guardadas. QWeather activado.', 'Zugangsdaten gespeichert. QWeather aktiviert.']],
  ['qweather_v1_cleared', ['凭据已清除，已切换到免密钥天气源', 'Credentials cleared. Using the key-free source.', 'Identifiants effacés. La source sans clé est activée.', '削除しました。キー不要のデータソースに切り替えました。', '삭제했습니다. 키가 필요 없는 소스를 사용합니다.', 'Credenciales eliminadas. Se usa la fuente sin clave.', 'Zugangsdaten gelöscht. Quelle ohne Schlüssel aktiviert.']],
  ['qweather_key_invalid', ['验证失败，请检查 Host、令牌、网络和订阅权限', 'Verification failed. Check the host, token, network and subscription.', 'Échec de la vérification. Vérifiez le domaine, le jeton, le réseau et l’abonnement.', '確認できませんでした。Host、トークン、通信と契約を確認してください。', '확인하지 못했습니다. Host, 토큰, 네트워크와 구독을 확인하세요.', 'Error de verificación. Revisa el host, token, red y suscripción.', 'Prüfung fehlgeschlagen. Host, Token, Netzwerk und Abonnement prüfen.']],
  ['settings_save_failed', ['保存失败，未应用更改。请检查本机存储后重试。', 'Could not save. Changes were not applied. Check device storage and retry.', 'Enregistrement impossible. Modifications non appliquées. Vérifiez le stockage et réessayez.', '保存できませんでした。変更は適用されていません。ストレージを確認して再試行してください。', '저장하지 못해 변경 사항이 적용되지 않았습니다. 저장 공간을 확인하고 다시 시도하세요.', 'No se pudo guardar. Los cambios no se aplicaron. Revisa el almacenamiento y reintenta.', 'Speichern fehlgeschlagen. Änderungen wurden nicht übernommen. Gerätespeicher prüfen und erneut versuchen.']],
  ['action_show', ['显示', 'Show', 'Afficher', '表示', '표시', 'Mostrar', 'Anzeigen']],
  ['action_hide', ['隐藏', 'Hide', 'Masquer', '非表示', '숨기기', 'Ocultar', 'Ausblenden']],
  ['action_retry', ['重试', 'Retry', 'Réessayer', '再試行', '다시 시도', 'Reintentar', 'Erneut versuchen']],
  ['weather_empty_title', ['从一座城市开始', 'Start with a city', 'Commencez par une ville', '都市を追加しましょう', '도시를 추가해 보세요', 'Empieza con una ciudad', 'Mit einer Stadt beginnen']],
  ['weather_empty_hint', ['搜索城市或使用当前位置，查看属于这里的天气。', 'Search for a city or use your location to see the weather here.', 'Recherchez une ville ou utilisez votre position pour consulter la météo.', '都市を検索するか、現在地の天気を表示できます。', '도시를 검색하거나 현재 위치의 날씨를 확인하세요.', 'Busca una ciudad o usa tu ubicación para ver el tiempo.', 'Stadt suchen oder aktuellen Standort für das Wetter verwenden.']],
  ['weather_load_failed', ['暂时无法更新天气', 'Weather could not be updated', 'La météo n’a pas pu être actualisée', '天気を更新できませんでした', '날씨를 업데이트할 수 없습니다', 'No se pudo actualizar el tiempo', 'Wetter konnte nicht aktualisiert werden']],
  ['weather_stale', ['更新未成功，正在显示上次保存的天气', 'Update failed. Showing the last saved weather.', 'Échec de l’actualisation. Dernière météo enregistrée affichée.', '更新できなかったため、保存済みの天気を表示しています。', '업데이트하지 못해 마지막으로 저장한 날씨를 표시합니다.', 'Error al actualizar. Se muestra el último tiempo guardado.', 'Aktualisierung fehlgeschlagen. Zuletzt gespeichertes Wetter wird angezeigt.']],
  ['search_empty', ['未找到城市，请尝试其他名称', 'No cities found. Try another name.', 'Aucune ville trouvée. Essayez un autre nom.', '都市が見つかりません。別の名前を試してください。', '도시를 찾을 수 없습니다. 다른 이름을 입력하세요.', 'No se encontraron ciudades. Prueba otro nombre.', 'Keine Stadt gefunden. Anderen Namen versuchen.']],
  ['location_failed', ['操作未完成，请检查定位权限、网络或本机存储后重试', 'Could not complete this action. Check location permission, network or device storage and retry.', 'Action impossible. Vérifiez l’autorisation de localisation, le réseau ou le stockage et réessayez.', '操作できませんでした。位置情報の権限、通信、ストレージを確認してください。', '작업을 완료하지 못했습니다. 위치 권한, 네트워크 또는 저장 공간을 확인하세요.', 'No se pudo completar. Revisa el permiso de ubicación, la red o el almacenamiento.', 'Aktion fehlgeschlagen. Standortberechtigung, Netzwerk oder Speicher prüfen.']],
  ['label_saved_cities', ['已保存的城市', 'Saved cities', 'Villes enregistrées', '保存済みの都市', '저장한 도시', 'Ciudades guardadas', 'Gespeicherte Städte']],
  ['label_source', ['数据来源', 'Data source', 'Source des données', 'データ提供元', '데이터 소스', 'Fuente de datos', 'Datenquelle']],
  ['label_observed', ['观测时间', 'Observed', 'Observation', '観測時刻', '관측 시각', 'Observación', 'Beobachtung']],
  ['label_precip_scale', ['降水量', 'Precipitation', 'Précipitations', '降水量', '강수량', 'Precipitación', 'Niederschlag']],
  ['action_move_up', ['上移', 'Move up', 'Monter', '上へ', '위로', 'Subir', 'Nach oben']],
  ['action_move_down', ['下移', 'Move down', 'Descendre', '下へ', '아래로', 'Bajar', 'Nach unten']],
  ['action_rename', ['重命名', 'Rename', 'Renommer', '名前を変更', '이름 변경', 'Renombrar', 'Umbenennen']],
  ['watch_empty', ['请先搜索并添加城市', 'Search and add a city first', 'Recherchez et ajoutez une ville', '都市を検索して追加してください', '먼저 도시를 검색하여 추가하세요', 'Busca y añade una ciudad', 'Zuerst eine Stadt suchen und hinzufügen']]
];

rows.push(
  ['storage_unavailable', ['无法读取本机数据，请重试。已有城市不会被清空。', 'Device data could not be read. Retry to restore your saved cities.', 'Lecture des données impossible. Réessayez pour retrouver vos villes.', '端末のデータを読み込めません。再試行してください。', '기기 데이터를 읽을 수 없습니다. 다시 시도하세요.', 'No se pueden leer los datos. Reintenta para recuperar tus ciudades.', 'Gerätedaten konnten nicht gelesen werden. Erneut versuchen.']],
  ['search_failed', ['搜索失败，请检查网络后重试', 'Search failed. Check the network and retry.', 'Recherche impossible. Vérifiez le réseau et réessayez.', '検索できませんでした。通信を確認して再試行してください。', '검색하지 못했습니다. 네트워크를 확인하고 다시 시도하세요.', 'Error de búsqueda. Revisa la red y reintenta.', 'Suche fehlgeschlagen. Netzwerk prüfen und erneut versuchen.']],
  ['settings_reduce_motion', ['减少动态效果', 'Reduce motion', 'Réduire les animations', '視差効果を減らす', '동작 줄이기', 'Reducir movimiento', 'Bewegung reduzieren']],
  ['settings_local_alerts', ['本地天气预警通知', 'Local weather alerts', 'Alertes météo locales', '天気の警報通知', '로컬 기상 특보', 'Alertas meteorológicas locales', 'Lokale Wetterwarnungen']],
  ['settings_local_alerts_hint', ['刷新天气时检查预警。后台送达时间由系统决定，不提供实时灾害告警保证。', 'Alerts are checked when weather refreshes. Background timing is controlled by the system. Delivery is not guaranteed for emergencies.', 'Les alertes sont vérifiées à l’actualisation. Le système contrôle l’arrière-plan. Aucune garantie en cas d’urgence.', '天気の更新時に警報を確認します。バックグラウンドの時刻はシステムが管理し、緊急時の配信は保証されません。', '날씨를 업데이트할 때 특보를 확인합니다. 백그라운드 실행은 시스템이 제어하며 긴급 상황의 전달은 보장되지 않습니다.', 'Las alertas se comprueban al actualizar. El sistema controla la ejecución en segundo plano. No se garantiza la entrega en emergencias.', 'Warnungen werden bei Wetteraktualisierung geprüft. Hintergrundausführung steuert das System. Keine Zustellgarantie im Notfall.']],
  ['forecast_coverage', ['预报覆盖范围', 'Forecast coverage', 'Période de prévision', '予報の対象期間', '예보 제공 범위', 'Cobertura del pronóstico', 'Vorhersagezeitraum']],
  ['action_details', ['查看明细', 'Show details', 'Afficher les détails', '詳細を表示', '상세 보기', 'Ver detalles', 'Details anzeigen']],
  ['minutely_no_rain', ['已提供的时段内未预报到降水', 'No precipitation forecast in the available period', 'Aucune précipitation prévue sur la période disponible', '提供された期間内に降水の予報はありません', '제공된 기간에 강수 예보가 없습니다', 'No se prevén precipitaciones en el período disponible', 'Kein Niederschlag im verfügbaren Zeitraum vorhergesagt']],
  ['label_interval', ['每段累计', 'Accumulation per interval', 'Cumul par intervalle', '区間ごとの降水量', '구간별 누적 강수량', 'Acumulación por intervalo', 'Menge pro Intervall']],
  ['action_back', ['返回', 'Back', 'Retour', '戻る', '뒤로', 'Volver', 'Zurück']]
);

rows.push(
  ['label_minutely', ["短时降水","Short-term precipitation","Précipitations à court terme","短時間降水予報","단기 강수량","Precipitación a corto plazo","Kurzfristiger Niederschlag"]],
  ['label_probability', ["降水概率","Precipitation probability","Risque de précipitations","降水確率","강수 확률","Probabilidad de precipitación","Niederschlagswahrscheinlichkeit"]],
  ['label_daytime', ["白天","Day","Jour","昼間","낮","Día","Tagsüber"]],
  ['label_nighttime', ["夜间","Night","Nuit","夜間","밤","Noche","Nachts"]],
  ['label_sunrise', ["日出","Sunrise","Lever du soleil","日の出","일출","Amanecer","Sonnenaufgang"]],
  ['label_sunset', ["日落","Sunset","Coucher du soleil","日の入り","일몰","Atardecer","Sonnenuntergang"]],
  ['label_temperature', ["气温","Temperature","Température","気温","기온","Temperatura","Temperatur"]],
  ['action_collapse', ["收起明细","Hide details","Masquer les détails","詳細を閉じる","상세 접기","Ocultar detalles","Details ausblenden"]],
  ['action_confirm_delete', ["确认删除","Confirm deletion","Confirmer la suppression","削除を確定","삭제 확인","Confirmar eliminación","Löschen bestätigen"]]
);

rows.push(
  ['settings_summary', ["每日天气摘要","Daily weather digest","Résumé quotidien","毎日の天気","일일 날씨 요약","Resumen diario","Tagesübersicht"]],
  ['settings_summary_hint', ["按默认城市当地时间，在所选时段内尝试发送一次。系统可能延迟或跳过。","Once in the selected window, in the default city’s time. Delivery may be delayed or skipped.","Une fois sur la plage choisie, heure locale de la ville par défaut. Envoi non garanti.","既定の都市の現地時間で、指定時間帯に1回。遅延や未配信の場合があります。","기본 도시 현지 시간으로 선택한 시간대에 한 번 시도합니다. 지연되거나 건너뛸 수 있습니다.","Una vez en la franja elegida, hora local de la ciudad predeterminada. El envío puede retrasarse u omitirse.","Einmal im gewählten Zeitraum der Standardstadt. Zustellung kann sich verzögern oder ausfallen."]],
  ['settings_off', ["关闭","Off","Désactivé","オフ","끔","Desactivado","Aus"]],
  ['settings_background_failed', ["后台任务未能更新，请重试","Background scheduling failed. Try again.","Échec de planification. Réessayez.","バックグラウンド設定に失敗しました。再試行してください。","백그라운드 예약 실패. 다시 시도하세요.","Error al programar. Reinténtalo.","Hintergrundplanung fehlgeschlagen. Erneut versuchen."]],
  ['settings_asset_failed', ["安全存储暂不可用，未载入凭据","Secure storage unavailable. Credentials were not loaded.","Stockage sécurisé indisponible. Identifiants non chargés.","安全なストレージが使えず、認証情報を読み込めません。","보안 저장소를 사용할 수 없어 인증 정보를 불러오지 못했습니다.","Almacenamiento seguro no disponible. No se cargaron las credenciales.","Sicherer Speicher nicht verfügbar. Zugangsdaten nicht geladen."]]
);

rows.push(
  ['cache_label', ["天气缓存内容","Weather cache content","Données météo en cache","天気キャッシュ","날씨 캐시","Caché del tiempo","Wettercache"]],
  ['cache_clear', ["清除天气缓存","Clear weather cache","Vider le cache météo","天気キャッシュを消去","날씨 캐시 지우기","Borrar caché del tiempo","Wettercache leeren"]],
  ['clear_local', ["删除本机数据","Delete local data","Supprimer les données locales","端末のデータを削除","기기 데이터 삭제","Borrar datos locales","Lokale Daten löschen"]],
  ['clear_failed', ["清理未全部完成，请重试。","Cleanup incomplete. Try again.","Suppression incomplète. Réessayez.","削除が完了していません。再試行してください。","일부 데이터가 남아 있습니다. 다시 시도하세요.","Borrado incompleto. Reinténtalo.","Löschen unvollständig. Erneut versuchen."]],
  ['privacy_policy_storage_body', ["清缓存保留城市和设置。删除本机数据将移除城市、设置、天气缓存、天气凭据和卡片绑定，并停用本机提醒。其他设备不受影响。","Clearing cache keeps cities and settings. Deleting local data removes cities, settings, weather cache, credentials and widget links, and stops reminders on this device only.","Vider le cache conserve villes et réglages. La suppression locale efface villes, réglages, cache, identifiants et liens des widgets et arrête les rappels sur cet appareil.","キャッシュ消去では都市と設定を保持します。端末データの削除では都市、設定、キャッシュ、認証情報、ウィジェットの関連付けを消去し、この端末の通知を停止します。","캐시를 지워도 도시와 설정은 유지됩니다. 기기 데이터 삭제 시 도시, 설정, 캐시, 인증 정보, 위젯 연결을 지우고 이 기기의 알림을 중지합니다.","Vaciar la caché conserva ciudades y ajustes. Borrar datos locales elimina ciudades, ajustes, caché, credenciales y vínculos de widgets y detiene los avisos solo en este dispositivo.","Cache leeren behält Orte und Einstellungen. Lokales Löschen entfernt Orte, Einstellungen, Cache, Zugangsdaten und Widget-Zuordnungen und stoppt Hinweise nur auf diesem Gerät."]],
  ['privacy_flow_out_body', ["搜索时发送搜索词。查询天气时通过 HTTPS 向所选服务发送坐标和语言。","Search sends the search term. Forecasts send coordinates and language to the selected service over HTTPS.","La recherche envoie les termes saisis. Les prévisions envoient coordonnées et langue au service choisi par HTTPS.","検索語は検索時に送信します。予報取得時に座標と言語を選択したサービスへ HTTPS で送信します。","검색 시 검색어를 전송합니다. 예보 조회 시 선택한 서비스에 HTTPS로 좌표와 언어를 보냅니다.","Se envían los términos de búsqueda. Las consultas envían coordenadas e idioma por HTTPS al servicio elegido.","Die Suche sendet Suchbegriffe. Für Vorhersagen gehen Koordinaten und Sprache per HTTPS an den gewählten Dienst."]],
  ['privacy_flow_push_title', ["本地通知","Local notifications","Notifications locales","ローカル通知","로컬 알림","Notificaciones locales","Lokale Mitteilungen"]],
  ['privacy_flow_push_body', ["仅在开启提醒后请求授权。使用默认城市的天气，后台执行时间由系统决定。","Permission is requested when you enable reminders. The system schedules updates for the default city.","Autorisation demandée à l’activation. Le système planifie les mises à jour pour la ville par défaut.","通知を有効にしたときに許可を求めます。既定の都市の更新時刻はシステムが決定します。","알림을 켜면 권한을 요청합니다. 시스템이 기본 도시의 업데이트를 예약합니다.","Se pide permiso al activar avisos. El sistema programa la actualización de la ciudad predeterminada.","Beim Aktivieren wird um Erlaubnis gebeten. Das System plant Updates für die Standardstadt."]],
  ['privacy_third_qweather_body', ["使用个人 API Host 和短期 JWT，兼容旧密钥。凭据保存在本机安全存储，仅用于向和风鉴权。","Uses your API Host and short-lived JWT or legacy key. Credentials are kept in local secure storage and sent to QWeather for authentication.","Utilise votre hôte API et un JWT temporaire ou une ancienne clé. Stockage sécurisé local et authentification auprès de QWeather uniquement.","専用 API ホストと短期 JWT または旧キーを使用。端末に安全に保存し、QWeather の認証にのみ使用します。","개인 API 호스트 및 단기 JWT 또는 기존 키를 사용합니다. 기기에 안전하게 보관하고 QWeather 인증에만 사용합니다.","Usa tu host API y JWT temporal o clave anterior. Se guardan de forma segura en el dispositivo y se envían a QWeather para autenticar.","Eigener API-Host mit kurzlebigem JWT oder altem Schlüssel. Sicher lokal gespeichert und nur zur Anmeldung an QWeather gesendet."]],
  ['privacy_third_openmeteo_body', ["免密钥天气查询和城市搜索。","Key-free forecasts and city search.","Prévisions et recherche sans clé.","キー不要の天気予報と都市検索。","키 없이 예보 및 도시 검색 제공.","Previsiones y búsqueda sin clave.","Vorhersage und Ortssuche ohne Schlüssel."]]
);

rows.push(
  ['perm_sync', ["与已组网设备同步城市和外观设置","Sync cities and appearance with connected devices","Synchroniser villes et apparence avec les appareils connectés","接続端末と都市や外観を同期","연결된 기기와 도시 및 화면 설정 동기화","Sincronizar ciudades y aspecto con dispositivos conectados","Orte und Darstellung mit verbundenen Geräten abgleichen"]],
  ['privacy_flow_sync_body', ["手动添加的城市及其删除操作、主题、温度单位和减少动态会同步到已组网设备。定位和凭据留在本机。","Shares saved cities and deletions, theme, temperature unit and reduced motion with connected devices. Current location and credentials stay local.","Partage villes ajoutées et suppressions, thème, unité et réduction des animations. Position et identifiants restent locaux.","登録都市と削除、テーマ、温度単位、動きの軽減を接続端末と同期します。現在地と認証情報は端末に残ります。","추가한 도시와 삭제, 테마, 온도 단위, 동작 줄이기를 동기화합니다. 현재 위치와 인증 정보는 제외됩니다.","Sincroniza ciudades y eliminaciones, tema, unidad y movimiento reducido. Ubicación actual y credenciales permanecen en el dispositivo.","Teilt Orte und Löschungen, Design, Temperatureinheit und reduzierte Bewegung. Standort und Zugangsdaten bleiben lokal."]],
  ['sync_waiting', ["设备暂不可用，已保留本机数据","Device unavailable. Local data retained.","Appareil indisponible. Données locales conservées.","端末に接続できません。ローカルデータは保持されます。","기기 연결 불가. 로컬 데이터가 유지됩니다.","Dispositivo no disponible. Se conservan los datos locales.","Gerät nicht verfügbar. Lokale Daten bleiben erhalten."]]
);

for (const [index, locale] of locales.entries()) {
  const targets = [locale];
  if (locale === 'zh_CN') targets.push('base');
  for (const target of targets) {
    const file = path.join(root, 'entry/src/main/resources', target, 'element/string.json');
    const data = JSON.parse(await fs.readFile(file, 'utf8'));
    for (const [name, values] of rows) {
      const existing = data.string.find(item => item.name === name);
      if (existing) existing.value = values[index];
      else data.string.push({ name, value: values[index] });
    }
    await fs.writeFile(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  }
}
console.log(`Updated ${rows.length} strings in ${locales.length} locales and base.`);

const watchNames = new Set(['action_confirm_delete', 'action_cancel', 'action_delete', 'action_back', 'location_search', 'action_search', 'msg_loading', 'search_failed',
  'search_empty', 'label_saved_cities', 'weather_stale', 'watch_empty', 'weather_load_failed', 'action_retry',
  'tab_locations', 'settings_theme', 'storage_unavailable']);
for (const locale of [...locales, 'base']) {
  const entry = JSON.parse(await fs.readFile(path.join(root, 'entry/src/main/resources', locale, 'element/string.json'), 'utf8'));
  const file = path.join(root, 'watch/src/main/resources', locale, 'element/string.json');
  await fs.mkdir(path.dirname(file), { recursive: true });
  let data;
  try { data = JSON.parse(await fs.readFile(file, 'utf8')); } catch { data = { string: [] }; }
  for (const item of entry.string.filter(item => watchNames.has(item.name))) {
    const existing = data.string.find(value => value.name === item.name);
    if (existing) existing.value = item.value;
    else data.string.push(item);
  }
  await fs.writeFile(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}
