/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（儿童中枢神经系统肿瘤 · 小童脑宝 PedCnsPal · NCCN #61）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（pediatric-cns-main）。
 * `API_PREFIX` 必须为包名 slug（pediatric-cns-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'pediatric-cns-main'
export const PACKAGE_NAME = '@xyb-community/pediatric-cns-workbench'
export const API_PREFIX = 'pediatric-cns'
export const HOME_DIR = 'pediatric-cns'
export const DB_FILE = 'pediatric_cns_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7861
