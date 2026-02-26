<?php
header('Content-Type: text/plain; charset=UTF-8');

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
  echo "invalid";
  exit;
}

/* honeypot ضد اسپم */
if (!empty($_POST["website"])) {
  echo "invalid";
  exit;
}

/* دریافت فیلدها */
$name   = isset($_POST["name"])   ? trim($_POST["name"])   : "";
$phone  = isset($_POST["phone"])  ? trim($_POST["phone"])  : "";
$device = isset($_POST["device"]) ? trim($_POST["device"]) : "";
$issue  = isset($_POST["issue"])  ? trim($_POST["issue"])  : "";
$topic  = isset($_POST["topic"])  ? trim($_POST["topic"])  : "";

/* اعتبارسنجی فیلدهای ضروری */
if ($name === "" || $phone === "" || $device === "" || $issue === "") {
  echo "invalid";
  exit;
}

/* پاکسازی خروجی برای ایمیل */
$name   = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
$phone  = htmlspecialchars($phone, ENT_QUOTES, 'UTF-8');
$device = htmlspecialchars($device, ENT_QUOTES, 'UTF-8');
$topic  = htmlspecialchars($topic, ENT_QUOTES, 'UTF-8');
$issue  = nl2br(htmlspecialchars($issue, ENT_QUOTES, 'UTF-8'));

if ($topic === "") {
  $topic = "ثبت نشده";
}

/* گیرنده */
$to = "poshtibanibartar9@gmail.com";

/* موضوع ایمیل */
$subject = "درخواست جدید از فرم تماس سایت Dell Services";

/* متن ایمیل (HTML) */
$message = "
<html>
  <body style='font-family:tahoma; direction:rtl;'>
    <h2>درخواست جدید ثبت شد</h2>
    <p><strong>نام:</strong> {$name}</p>
    <p><strong>تلفن:</strong> {$phone}</p>
    <p><strong>دستگاه:</strong> {$device}</p>
    <p><strong>نوع درخواست:</strong> {$topic}</p>
    <p><strong>شرح مشکل:</strong><br>{$issue}</p>
    <hr>
    <p style='color:#666; font-size:12px;'>
      ارسال شده از صفحه تماس با ما
    </p>
  </body>
</html>
";

/* هدرها */
$headers  = "MIME-Version: 1.0\r\n";
$headers .= "Content-type:text/html;charset=UTF-8\r\n";

/*
  خیلی مهم:
  بهتر است From روی دامنه سایت باشد تا اسپم نشود.
  اینجا به صورت خودکار از دامنه فعلی استفاده می کنیم.
  اگر خواستی دستی بگذار، خط زیر را تغییر بده.
*/
$host = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : "dell-services.ir";
$host = preg_replace('/^www\./i', '', $host);
$fromEmail = "noreply@" . $host;

$headers .= "From: Dell Services <{$fromEmail}>\r\n";
$headers .= "Reply-To: {$fromEmail}\r\n";

/* ارسال */
$sent = mail($to, $subject, $message, $headers);

echo $sent ? "success" : "error";
exit;