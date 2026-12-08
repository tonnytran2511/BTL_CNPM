import { t } from "../i18n/language";

export function AboutPage() {
  return (
    <section className="service-page about-page">
      <p className="eyebrow">{t("Giới thiệu")}</p>
      <h1>Smart E-Mobility Hub</h1>
      <p>
        {t(
          "Smart E-Mobility Hub là đồ án Công nghệ Phần mềm về điều phối phương tiện điện trong Khu đô thị ĐHQG-HCM. Ứng dụng mô phỏng mạng lưới điểm đỗ, sạc và xe điện dùng chung kết nối ga Metro, các trường đại học, ký túc xá và khu dịch vụ.",
        )}
      </p>
      <h2>{t("Dành cho người sử dụng")}</h2>
      <p>
        {t(
          "Xem tình trạng từng Hub, tìm xe và kiểm tra pin trước khi thuê. Với xe cá nhân, bạn có thể đăng ký phương tiện, chọn Hub để đặt chỗ đỗ và gửi yêu cầu sạc.",
        )}
      </p>
      <h2>{t("Dành cho người vận hành")}</h2>
      <p>
        {t(
          "Theo dõi sức chứa, xử lý sự cố, phân bổ cổng sạc và điều chuyển xe giữa các Hub. Mô phỏng What-if giúp thử trước các tình huống như nhu cầu tăng đột biến, thiếu chỗ đỗ hoặc cổng sạc gặp sự cố.",
        )}
      </p>
      <h2>{t("Phạm vi bản thử nghiệm")}</h2>
      <p>
        {t(
          "Tình trạng xe, chỗ đỗ và cổng sạc trên bản thử nghiệm sử dụng dữ liệu mô phỏng của đồ án.",
        )}
      </p>
    </section>
  );
}
