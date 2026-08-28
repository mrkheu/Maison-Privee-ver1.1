export interface SiteContent {
  // Hero Section
  heroSubtitle: string;
  heroTitle: string;
  heroLocation: string;
  heroDescription: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  heroBgImage: string;

  // Introduction Section (Dấu Ấn Tinh Hoa)
  introCategory: string;
  introTitle: string;
  introParagraph1: string;
  introParagraph2: string;
  introStat1Number: string;
  introStat1Label: string;
  introStat2Number: string;
  introStat2Label: string;
  introStat3Number: string;
  introStat3Label: string;
  introBadgeTitle: string;
  introBadgeSubtitle: string;
  introImage: string;

  // Amenities Section
  amenitiesCategory: string;
  amenitiesTitle: string;
  amenitiesSubtitle: string;

  // Apartments Section
  apartmentsCategory: string;
  apartmentsTitle: string;
  apartmentsSubtitle: string;

  // Progress Section
  progressCategory: string;
  progressTitle: string;
  progressSubtitle: string;

  // Payment Policy Section
  paymentCategory: string;
  paymentTitle: string;
  paymentSubtitle: string;
  paymentImage: string;
  paymentPerk1Title: string;
  paymentPerk1Desc: string;
  paymentPerk2Title: string;
  paymentPerk2Desc: string;
  paymentPerk3Title: string;
  paymentPerk3Desc: string;

  // Location Section
  locationCategory: string;
  locationTitle: string;
  locationSubtitle: string;
  locationImage: string;

  // Contact Form Section
  contactCategory: string;
  contactTitle: string;
  contactSubtitle: string;
  contactHotline: string;
  contactZalo: string;
  contactEmail: string;
  contactAddress: string;

  // Footer Section
  footerBrand: string;
  footerCopyright: string;
  footerAddress: string;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  // Hero
  heroSubtitle: 'TUYỆT TÁC CĂN HỘ HẠNG SANG',
  heroTitle: 'MAISON PRIVÉE',
  heroLocation: 'Khu đô thị Nam Thăng Long (Ciputra), Tây Hồ, Hà Nội',
  heroDescription: 'Kiến tạo chuẩn mực sống độc bản tại tâm điểm Ciputra Tây Hồ, nơi hội tụ giá trị tinh hoa và di sản kiến trúc vượt thời gian.',
  heroCtaPrimary: 'KHÁM PHÁ NGAY',
  heroCtaSecondary: 'ĐĂNG KÝ TƯ VẤN',
  heroBgImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBH30ahpk97Xqx9Q4BwxFOBz4Pqgzot4q2eyHULSnsSdMcgEX7V9gF5BgprNEQcz_8Icbl_bNI7tPh8ySi__5ojJvKfUrOhCE58_LwrnhGn9ai_J8lFHSx0MsE6bhTUMLQMi3HMbQDjDy82YxcpcyAUM3grL6xST6tH2FGJL4x-hoRuH13rQ3vBxdng1kw2rULa3upvoeioHTj8e0mzH6JcIX0Y8TXr0nrvtG74SYVdZxJ4E0-gexIZbA',

  // Introduction
  introCategory: 'TỔNG QUAN DỰ ÁN',
  introTitle: 'Dấu Ấn Tinh Hoa',
  introParagraph1: 'Maison Privée là dự án căn hộ hạng sang gồm 490 căn (2 tòa tháp 35 tầng) tại khu đô thị Ciputra, Tây Hồ, Hà Nội, do liên doanh CapitaLand Development, Mitsubishi Estate và Nomura Real Estate phát triển.',
  introParagraph2: 'Tọa lạc tại vùng đất di sản Tây Hồ, dự án kiêu hãnh khẳng định vị thế độc tôn với một tọa độ kim cương hội tụ đầy đủ các giá trị phong thủy hoàng kim, quy hoạch tương lai bứt phá và khả năng kết nối không giới hạn.',
  introStat1Number: '490',
  introStat1Label: 'CĂN HỘ GIỚI HẠN',
  introStat2Number: '2029',
  introStat2Label: 'NĂM BÀN GIAO',
  introStat3Number: '246',
  introStat3Label: 'THANG MÁY RIÊNG',
  introBadgeTitle: 'Tâm Điểm Ciputra',
  introBadgeSubtitle: 'TÂY HỒ - HÀ NỘI',
  introImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBH30ahpk97Xqx9Q4BwxFOBz4Pqgzot4q2eyHULSnsSdMcgEX7V9gF5BgprNEQcz_8Icbl_bNI7tPh8ySi__5ojJvKfUrOhCE58_LwrnhGn9ai_J8lFHSx0MsE6bhTUMLQMi3HMbQDjDy82YxcpcyAUM3grL6xST6tH2FGJL4x-hoRuH13rQ3vBxdng1kw2rULa3upvoeioHTj8e0mzH6JcIX0Y8TXr0nrvtG74SYVdZxJ4E0-gexIZbA',

  // Amenities
  amenitiesCategory: 'HỆ SINH THÁI TIỆN ÍCH 6 SAO',
  amenitiesTitle: 'Đặc Quyền Thượng Lưu',
  amenitiesSubtitle: 'Hơn 50+ tiện ích đặc quyền riêng biệt chuẩn resort quốc tế nâng niu từng khoảnh khắc sống của chủ nhân danh giá.',

  // Apartments
  apartmentsCategory: 'BỘ SƯU TẬP ĐỘC BẢN',
  apartmentsTitle: 'Bộ Sưu Tập Không Gian Sống',
  apartmentsSubtitle: 'Thiết kế tinh tế, tối ưu tầm nhìn panorama đắt giá, mang lại sự riêng tư tối đa và công nghệ lọc không khí chuẩn WELL.',

  // Progress
  progressCategory: 'TIẾN ĐỘ THỰC TẾ',
  progressTitle: 'Thực Tế Tiến Độ Thi Công',
  progressSubtitle: 'Cập nhật những hình ảnh mới nhất từ công trường dự án Maison Privée Ciputra.',

  // Payment
  paymentCategory: 'ƯU ĐÃI ĐẶC QUYỀN',
  paymentTitle: 'Chính Sách Thanh Toán Linh Hoạt',
  paymentSubtitle: 'Đầu tư thông thái với tiến độ thanh toán được thiết kế ưu việt, đồng hành cùng quý khách trên hành trình sở hữu không gian sống đẳng cấp tại trung tâm Thủ Đô.',
  paymentImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAWeBLvSDRC3V5m-ke43KcEDOON-_qEAyiIgEELPus1qzScexH5zijfQh8MfYcopQtMemTuLgN2v8cGVYBh7XJqrqWiOt1Q-RKCHKRB6xOPn3cp_DKjvsDd1iId-OegsOP0QoZh6Ten7ckzCTATaGwWx2wzlixY61LW1qeKZJf1mdaHMyq0RjABDLU1mItQnWIThULlJYq29WCHF7UORg_wrxqh2yW8hye92cBrl5If3Tc5px95IRbpPA',
  paymentPerk1Title: 'Thanh toán thảnh thơi',
  paymentPerk1Desc: 'Chia nhỏ thành nhiều đợt linh hoạt cho tới khi nhận bàn giao nhà năm 2029.',
  paymentPerk2Title: 'Hỗ trợ lãi suất 0%',
  paymentPerk2Desc: 'Ân hạn nợ gốc và miễn phí trả nợ trước hạn trong suốt thời gian hỗ trợ lãi suất.',
  paymentPerk3Title: 'Chiết khấu đặc quyền',
  paymentPerk3Desc: 'Ưu đãi thanh toán sớm lên tới 8% cùng gói quà tặng nội thất cao cấp.',

  // Location
  locationCategory: 'VỊ TRÍ ĐẮC ĐỊA',
  locationTitle: 'Vị Trí Tâm Điểm',
  locationSubtitle: 'Tọa lạc tại trung tâm khu đô thị Ciputra, Tây Hồ — vùng đất di sản với phong thủy thịnh vượng và khả năng kết nối hoàn hảo tới mọi điểm đến huyết mạch của Thủ đô.',
  locationImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAWeBLvSDRC3V5m-ke43KcEDOON-_qEAyiIgEELPus1qzScexH5zijfQh8MfYcopQtMemTuLgN2v8cGVYBh7XJqrqWiOt1Q-RKCHKRB6xOPn3cp_DKjvsDd1iId-OegsOP0QoZh6Ten7ckzCTATaGwWx2wzlixY61LW1qeKZJf1mdaHMyq0RjABDLU1mItQnWIThULlJYq29WCHF7UORg_wrxqh2yW8hye92cBrl5If3Tc5px95IRbpPA',

  // Contact
  contactCategory: 'ĐĂNG KÝ TƯ VẤN & TRẢI NGHIỆM',
  contactTitle: 'Trở Thành Chủ Nhân Maison Privée',
  contactSubtitle: 'Để lại thông tin để nhận trọn bộ tài liệu dự án, bảng giá độc quyền và đăng ký tham quan nhà mẫu.',
  contactHotline: '0987 629 821',
  contactZalo: '0987 629 821',
  contactEmail: 'contact@maisonprivee-ciputra.com',
  contactAddress: 'KĐT Ciputra Nam Thăng Long, Tây Hồ, Hà Nội',

  // Footer
  footerBrand: 'MAISON PRIVÉE',
  footerCopyright: '© 2026 Maison Privée by CapitaLand Development, Mitsubishi Estate & Nomura Real Estate. All Rights Reserved.',
  footerAddress: 'Địa chỉ: Lô IA20, KĐT Nam Thăng Long (Ciputra), Phường Phú Thượng, Quận Tây Hồ, Hà Nội',
};

export const PRESET_GALLERY_IMAGES = [
  {
    title: 'Phối cảnh tổng thể Ciputra',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBH30ahpk97Xqx9Q4BwxFOBz4Pqgzot4q2eyHULSnsSdMcgEX7V9gF5BgprNEQcz_8Icbl_bNI7tPh8ySi__5ojJvKfUrOhCE58_LwrnhGn9ai_J8lFHSx0MsE6bhTUMLQMi3HMbQDjDy82YxcpcyAUM3grL6xST6tH2FGJL4x-hoRuH13rQ3vBxdng1kw2rULa3upvoeioHTj8e0mzH6JcIX0Y8TXr0nrvtG74SYVdZxJ4E0-gexIZbA',
  },
  {
    title: 'Mặt bằng cảnh quan hoàng hôn',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Sảnh đón Grand Lobby 5 sao',
    url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Hồ bơi vô cực điện phân muối',
    url: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Nội thất Penthouse siêu sang',
    url: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Phòng khách View Hồ Tây Panorama',
    url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
  },
];
