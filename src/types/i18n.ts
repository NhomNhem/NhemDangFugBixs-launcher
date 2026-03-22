export interface Translation {
  welcome: string;
  login: {
    title: string;
    username: string;
    password: string;
    submit: string;
    forgotPassword: string;
    register: string;
    rememberMe: string;
  };
  launcher: {
    title: string;
    news: string;
    play: string;
    settings: string;
    exit: string;
    patching: string;
    downloading: string;
    extracting: string;
    launching: string;
    install: string;
    update: string;
    retry: string;
    logout: string;
  };
  errors: {
    network: string;
    authentication: string;
    fileNotFound: string;
    diskSpace: string;
  };
}

export const translations: Record<string, Translation> = {
  en: {
    welcome: "Welcome to NhomToongTenzz Launcher",
    login: {
      title: "Login",
      username: "Username",
      password: "Password",
      submit: "Login",
      forgotPassword: "Forgot Password?",
      register: "Create Account",
      rememberMe: "Remember Me"
    },
    launcher: {
      title: "NhomToongTenzz Launcher",
      news: "News",
      play: "Play",
      settings: "Settings",
      exit: "Exit",
      patching: "Patching...",
      downloading: "Downloading...",
      extracting: "Extracting...",
      launching: "Launching...",
      install: "Install",
      update: "Update",
      retry: "Retry",
      logout: "Logout"
    },
    errors: {
      network: "Network error. Please check your connection.",
      authentication: "Authentication failed. Please check your credentials.",
      fileNotFound: "Game files not found. Please reinstall.",
      diskSpace: "Insufficient disk space."
    }
  },
  vi: {
    welcome: "Chào mừng đến với NhomToongTenzz Launcher",
    login: {
      title: "Đăng nhập",
      username: "Tên đăng nhập",
      password: "Mật khẩu",
      submit: "Đăng nhập",
      forgotPassword: "Quên mật khẩu?",
      register: "Tạo tài khoản",
      rememberMe: "Ghi nhớ đăng nhập"
    },
    launcher: {
      title: "NhomToongTenzz Launcher",
      news: "Tin tức",
      play: "Chơi",
      settings: "Cài đặt",
      exit: "Thoát",
      patching: "Đang cập nhật...",
      downloading: "Đang tải...",
      extracting: "Đang giải nén...",
      launching: "Đang khởi động...",
      install: "Cài đặt",
      update: "Cập nhật",
      retry: "Thử lại",
      logout: "Đăng xuất"
    },
    errors: {
      network: "Lỗi mạng. Vui lòng kiểm tra kết nối của bạn.",
      authentication: "Xác thực thất bại. Vui lòng kiểm tra thông tin đăng nhập.",
      fileNotFound: "Không tìm thấy file game. Vui lòng cài đặt lại.",
      diskSpace: "Không đủ dung lượng đĩa."
    }
  }
};
