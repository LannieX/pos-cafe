export const ERROR_LOGIN: Record<string, string> = {
  // 🔐 Auth
  INVALID_CREDENTIALS: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
  AUTH_INVALID_TOKEN: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่',
  AUTH_USER_NOT_FOUND: 'ไม่พบผู้ใช้งานในระบบ',
  MISSING_CREDENTIALS: 'กรุณากรอกอีเมลและรหัสผ่าน',
  LOGIN_FAILED: 'ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่',

  // 🏢 Company
  COMPANY_NOT_FOUND: 'คุณไม่ได้อยู่ในบริษัทนี้',
  COMPANY_INACTIVE: 'บริษัทถูกระงับการใช้งาน กรุณาติดต่อแอดมิน',

  // 💳 Subscription / Billing
  SUBSCRIPTION_EXPIRED: 'แพ็กเกจหมดอายุ กรุณาติดต่อแอดมิน',
  SUBSCRIPTION_NOT_FOUND: 'ไม่พบข้อมูลแพ็กเกจ',
  PLAN_FEATURE_DISABLED: 'แพ็กเกจปัจจุบันไม่รองรับฟีเจอร์นี้',
  PLAN_LIMIT_EXCEEDED: 'คุณใช้งานเกินจำนวนที่แพ็กเกจกำหนด',

  // 🚦 Permission / Access
  FORBIDDEN: 'คุณไม่มีสิทธิ์ใช้งานฟีเจอร์นี้',
  ACCESS_DENIED: 'ไม่สามารถเข้าถึงทรัพยากรนี้ได้',

  // 🌐 System / Network
  REQUEST_TIMEOUT: 'ระบบตอบสนองช้า กรุณาลองใหม่',
  SERVICE_UNAVAILABLE: 'ระบบไม่พร้อมใช้งานชั่วคราว',
  INTERNAL_SERVER_ERROR: 'เกิดข้อผิดพลาดภายในระบบ',
}