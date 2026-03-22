export interface Translation {
  // Login
  loginTitle: string;
  registerTitle: string;
  username: string;
  email: string;
  displayName: string;
  password: string;
  rememberMe: string;
  forgotPass: string;
  btnLogin: string;
  btnRegister: string;
  noAccount: string;
  hasAccount: string;
  loggingIn: string;
  registering: string;
  loginError: string;
  registerError: string;
  fieldRequired: string;
  fieldEmailInvalid: string;
  // Actions
  btnInstall: string;
  btnPlay: string;
  btnBuy: string;
  statusDownloading: string;
  statusRunning: string;
  statusPatching: string;
  statusLaunching: string;
  // Labels
  server: string;
  ping: string;
  gameGenre: string;
  online: string;
  certified: string;
  // Tabs
  tabOverview: string;
  tabNews: string;
  tabStore: string;
  // Panels
  requirements: string;
  patchNotes: string;
  minReq: string;
  recReq: string;
  latest: string;
  // Store
  itemShop: string;
  price: string;
  purchaseFinal: string;
  // Buy panel
  purchaseGame: string;
  purchaseType: string;
  buyForMyself: string;
  buyForMyselfDesc: string;
  sendAsGift: string;
  sendAsGiftDesc: string;
  getGameKey: string;
  getGameKeyDesc: string;
  recipientUsername: string;
  keyDelivery: string;
  keyDeliveryDesc: string;
  total: string;
  purchaseNow: string;
  purchaseTerms: string;
  // Settings
  settings: string;
  settingsGeneral: string;
  settingsGames: string;
  settingsDownloads: string;
  settingsAccount: string;
  settingsAbout: string;
  // Settings — General
  settingApplication: string;
  settingLanguage: string;
  settingLanguageDesc: string;
  settingStartup: string;
  settingStartupDesc: string;
  settingMinimizeToTray: string;
  settingMinimizeToTrayDesc: string;
  settingHardwareAccel: string;
  settingHardwareAccelDesc: string;
  settingNotifications: string;
  settingGameUpdates: string;
  settingGameUpdatesDesc: string;
  settingEvents: string;
  settingEventsDesc: string;
  settingFriendActivity: string;
  settingFriendActivityDesc: string;
  // Settings — Games
  settingInstalledGames: string;
  settingInstalled: string;
  settingCloseOnLaunch: string;
  settingCloseOnLaunchDesc: string;
  settingReopenOnExit: string;
  settingReopenOnExitDesc: string;
  settingVerifyFiles: string;
  settingVerifyFilesDesc: string;
  // Settings — Downloads
  settingStorage: string;
  settingInstallDir: string;
  settingInstallDirDesc: string;
  settingBrowse: string;
  settingNetwork: string;
  settingSpeedLimit: string;
  settingSpeedLimitDesc: string;
  settingDownloadWhilePlaying: string;
  settingDownloadWhilePlayingDesc: string;
  settingAutoUpdate: string;
  settingAutoUpdateDesc: string;
  // Settings — Account
  settingSecurity: string;
  settingChangePassword: string;
  settingChangePasswordDesc: string;
  settingChange: string;
  settingTwoFactor: string;
  settingTwoFactorDesc: string;
  settingSession: string;
  settingSignOut: string;
  settingSignOutDesc: string;
  signOut: string;
  // Settings — About
  settingSystem: string;
  settingUpdates: string;
  settingAutoUpdateLauncher: string;
  settingAutoUpdateLauncherDesc: string;
  settingCheckUpdate: string;
  settingCheckUpdateDesc: string;
  settingCheckNow: string;
  // Sidebar
  sidebarSettings: string;
  sidebarLogout: string;
  updateAvailable: string;
}

export const translations: Record<'en' | 'vi', Translation> = {
  vi: {
    loginTitle: 'Đăng Nhập',
    registerTitle: 'Tạo Tài Khoản',
    username: 'Tên đăng nhập',
    email: 'Email',
    displayName: 'Tên hiển thị',
    password: 'Mật khẩu',
    rememberMe: 'Ghi nhớ tôi',
    forgotPass: 'Quên mật khẩu?',
    btnLogin: 'Đăng Nhập',
    btnRegister: 'Tạo Tài Khoản',
    noAccount: 'Chưa có tài khoản? Đăng ký ngay',
    hasAccount: 'Đã có tài khoản? Đăng nhập',
    loggingIn: 'Đang đăng nhập...',
    registering: 'Đang tạo tài khoản...',
    loginError: 'Sai tên đăng nhập hoặc mật khẩu',
    registerError: 'Đăng ký thất bại. Vui lòng thử lại.',
    fieldRequired: 'Vui lòng điền đầy đủ thông tin.',
    fieldEmailInvalid: 'Email không hợp lệ.',
    btnInstall: 'Cài đặt ngay',
    btnPlay: 'Chơi Ngay',
    btnBuy: 'Mua Ngay',
    statusDownloading: 'Đang tải',
    statusRunning: 'Đang chạy...',
    statusPatching: 'Đang cập nhật',
    statusLaunching: 'Đang khởi động',
    server: 'Máy chủ',
    ping: 'Độ trễ',
    gameGenre: 'Sinh tồn / Hành động',
    online: 'Trực tuyến',
    certified: 'NhomToong Chứng nhận',
    tabOverview: 'Tổng quan',
    tabNews: 'Tin tức',
    tabStore: 'Cửa hàng',
    requirements: 'Cấu hình yêu cầu',
    patchNotes: 'Bản cập nhật',
    minReq: 'Cấu hình tối thiểu',
    recReq: 'Cấu hình đề nghị',
    latest: 'Mới nhất',
    itemShop: 'Cửa hàng vật phẩm',
    price: 'Giá',
    purchaseFinal: 'Giao dịch không thể hoàn tiền',
    purchaseGame: 'Mua game',
    purchaseType: 'Hình thức mua',
    buyForMyself: 'Mua cho bản thân',
    buyForMyselfDesc: 'Thêm vào thư viện của bạn',
    sendAsGift: 'Tặng bạn bè',
    sendAsGiftDesc: 'Gửi tặng cho bạn bè',
    getGameKey: 'Lấy mã game',
    getGameKeyDesc: 'Nhận mã kích hoạt qua email',
    recipientUsername: 'Tên người nhận',
    keyDelivery: 'Giao mã',
    keyDeliveryDesc: 'Mã game sẽ được gửi đến email đã đăng ký trong vài phút sau khi mua. Mã chỉ dùng một lần và không hoàn tiền.',
    total: 'Tổng cộng',
    purchaseNow: 'Mua ngay',
    purchaseTerms: 'Khi mua bạn đồng ý với Điều khoản dịch vụ NhomToong',
    settings: 'Cài đặt',
    settingsGeneral: 'Chung',
    settingsGames: 'Game',
    settingsDownloads: 'Tải xuống',
    settingsAccount: 'Tài khoản',
    settingsAbout: 'Giới thiệu',
    settingApplication: 'Ứng dụng',
    settingLanguage: 'Ngôn ngữ',
    settingLanguageDesc: 'Ngôn ngữ hiển thị giao diện',
    settingStartup: 'Khởi động cùng Windows',
    settingStartupDesc: 'Mở launcher khi Windows khởi động',
    settingMinimizeToTray: 'Thu nhỏ xuống khay hệ thống',
    settingMinimizeToTrayDesc: 'Tiếp tục chạy trong khay khi đóng',
    settingHardwareAccel: 'Tăng tốc phần cứng',
    settingHardwareAccelDesc: 'Dùng GPU để hiển thị launcher',
    settingNotifications: 'Thông báo',
    settingGameUpdates: 'Cập nhật game',
    settingGameUpdatesDesc: 'Thông báo khi có bản cập nhật mới',
    settingEvents: 'Sự kiện & khuyến mãi',
    settingEventsDesc: 'Tin tức về sự kiện và giảm giá trong game',
    settingFriendActivity: 'Hoạt động bạn bè',
    settingFriendActivityDesc: 'Khi bạn bè online hoặc bắt đầu chơi game',
    settingInstalledGames: 'Game đã cài đặt',
    settingInstalled: 'Đã cài',
    settingCloseOnLaunch: 'Đóng launcher khi khởi động game',
    settingCloseOnLaunchDesc: 'Ẩn launcher khi game đang chạy',
    settingReopenOnExit: 'Mở lại khi thoát game',
    settingReopenOnExitDesc: 'Hiện launcher khi game đóng',
    settingVerifyFiles: 'Kiểm tra file trước khi chơi',
    settingVerifyFilesDesc: 'Kiểm tra tính toàn vẹn mỗi lần khởi động',
    settingStorage: 'Lưu trữ',
    settingInstallDir: 'Thư mục cài đặt',
    settingInstallDirDesc: 'Vị trí mặc định để cài game',
    settingBrowse: 'Chọn',
    settingNetwork: 'Mạng',
    settingSpeedLimit: 'Giới hạn tốc độ tải',
    settingSpeedLimitDesc: 'Băng thông tối đa khi tải xuống',
    settingDownloadWhilePlaying: 'Tải trong khi chơi',
    settingDownloadWhilePlayingDesc: 'Cho phép tải xuống khi đang chơi game',
    settingAutoUpdate: 'Tự động cập nhật game',
    settingAutoUpdateDesc: 'Tải bản cập nhật tự động trong nền',
    settingSecurity: 'Bảo mật',
    settingChangePassword: 'Đổi mật khẩu',
    settingChangePasswordDesc: 'Cập nhật mật khẩu tài khoản',
    settingChange: 'Đổi',
    settingTwoFactor: 'Xác thực hai yếu tố',
    settingTwoFactorDesc: 'Thêm lớp bảo mật cho tài khoản',
    settingSession: 'Phiên đăng nhập',
    settingSignOut: 'Đăng xuất',
    settingSignOutDesc: 'Thoát khỏi tài khoản NhomToong',
    signOut: 'Đăng xuất',
    settingSystem: 'Hệ thống',
    settingUpdates: 'Cập nhật',
    settingAutoUpdateLauncher: 'Tự động cập nhật launcher',
    settingAutoUpdateLauncherDesc: 'Tải bản cập nhật launcher tự động',
    settingCheckUpdate: 'Cập nhật launcher',
    settingCheckUpdateDesc: 'Kiểm tra phiên bản mới hơn',
    settingCheckNow: 'Kiểm tra',
    sidebarSettings: 'Cài đặt',
    sidebarLogout: 'Đăng xuất',
    updateAvailable: 'Có bản cập nhật',
  },
  en: {
    loginTitle: 'Sign In',
    registerTitle: 'Create Account',
    username: 'Username',
    email: 'Email',
    displayName: 'Display Name',
    password: 'Password',
    rememberMe: 'Stay signed in',
    forgotPass: 'Forgot password?',
    btnLogin: 'Sign In',
    btnRegister: 'Create Account',
    noAccount: "Don't have an account? Sign up",
    hasAccount: 'Already have an account? Sign in',
    loggingIn: 'Signing in...',
    registering: 'Creating account...',
    loginError: 'Invalid username or password',
    registerError: 'Registration failed. Please try again.',
    fieldRequired: 'Please fill in all fields.',
    fieldEmailInvalid: 'Invalid email address.',
    btnInstall: 'Install Now',
    btnPlay: 'Play Now',
    btnBuy: 'Buy Now',
    statusDownloading: 'Downloading',
    statusRunning: 'Running...',
    statusPatching: 'Updating',
    statusLaunching: 'Launching',
    server: 'Server',
    ping: 'Ping',
    gameGenre: 'Survival / Action',
    online: 'Online',
    certified: 'NhomToong Certified',
    tabOverview: 'Overview',
    tabNews: 'News',
    tabStore: 'Store',
    requirements: 'System Requirements',
    patchNotes: 'Patch Notes',
    minReq: 'Minimum',
    recReq: 'Recommended',
    latest: 'Latest',
    itemShop: 'Item Shop',
    price: 'Price',
    purchaseFinal: 'Purchases are final and non-refundable',
    purchaseGame: 'Purchase Game',
    purchaseType: 'Purchase Type',
    buyForMyself: 'Buy for Myself',
    buyForMyselfDesc: 'Add to your own library',
    sendAsGift: 'Send as Gift',
    sendAsGiftDesc: 'Gift to a friend',
    getGameKey: 'Get Game Key',
    getGameKeyDesc: 'Receive a redeemable key via email',
    recipientUsername: 'Recipient Username',
    keyDelivery: 'Key Delivery',
    keyDeliveryDesc: 'Your game key will be sent to your registered email within a few minutes of purchase. Keys are single-use and non-refundable.',
    total: 'Total',
    purchaseNow: 'Purchase Now',
    purchaseTerms: 'By purchasing you agree to the NhomToong Terms of Service',
    settings: 'Settings',
    settingsGeneral: 'General',
    settingsGames: 'Games',
    settingsDownloads: 'Downloads',
    settingsAccount: 'Account',
    settingsAbout: 'About',
    settingApplication: 'Application',
    settingLanguage: 'Language',
    settingLanguageDesc: 'Interface display language',
    settingStartup: 'Launch on startup',
    settingStartupDesc: 'Start launcher when Windows boots',
    settingMinimizeToTray: 'Minimize to tray',
    settingMinimizeToTrayDesc: 'Keep running in system tray when closed',
    settingHardwareAccel: 'Hardware acceleration',
    settingHardwareAccelDesc: 'Use GPU for launcher rendering',
    settingNotifications: 'Notifications',
    settingGameUpdates: 'Game updates',
    settingGameUpdatesDesc: 'Notify when a game update is available',
    settingEvents: 'Events & promotions',
    settingEventsDesc: 'News about in-game events and sales',
    settingFriendActivity: 'Friend activity',
    settingFriendActivityDesc: 'When friends come online or start a game',
    settingInstalledGames: 'Installed Games',
    settingInstalled: 'Installed',
    settingCloseOnLaunch: 'Close launcher on game start',
    settingCloseOnLaunchDesc: 'Hide launcher window when a game launches',
    settingReopenOnExit: 'Reopen on game exit',
    settingReopenOnExitDesc: 'Bring launcher back when game closes',
    settingVerifyFiles: 'Verify files before launch',
    settingVerifyFilesDesc: 'Check game integrity on each launch',
    settingStorage: 'Storage',
    settingInstallDir: 'Install directory',
    settingInstallDirDesc: 'Default location for game installations',
    settingBrowse: 'Browse',
    settingNetwork: 'Network',
    settingSpeedLimit: 'Download speed limit',
    settingSpeedLimitDesc: 'Max bandwidth used during downloads',
    settingDownloadWhilePlaying: 'Download while playing',
    settingDownloadWhilePlayingDesc: 'Allow downloads to run during gameplay',
    settingAutoUpdate: 'Auto-update games',
    settingAutoUpdateDesc: 'Download updates automatically in background',
    settingSecurity: 'Security',
    settingChangePassword: 'Change password',
    settingChangePasswordDesc: 'Update your account password',
    settingChange: 'Change',
    settingTwoFactor: 'Two-factor authentication',
    settingTwoFactorDesc: 'Add an extra layer of security',
    settingSession: 'Session',
    settingSignOut: 'Sign out',
    settingSignOutDesc: 'Log out of your NhomToong account',
    signOut: 'Sign Out',
    settingSystem: 'System',
    settingUpdates: 'Updates',
    settingAutoUpdateLauncher: 'Auto-update launcher',
    settingAutoUpdateLauncherDesc: 'Download launcher updates automatically',
    settingCheckUpdate: 'Launcher update',
    settingCheckUpdateDesc: 'Check if a newer version is available',
    settingCheckNow: 'Check Now',
    sidebarSettings: 'Settings',
    sidebarLogout: 'Sign Out',
    updateAvailable: 'Update Available',
  },
};
