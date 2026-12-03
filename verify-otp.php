<?php

require_once __DIR__ . "/verify-tele.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    exit("Invalid request.");
}

$method = $_POST["otp_method"] ?? "";

if (!in_array($method, ["email", "text"], true)) {
    exit("Please select a valid delivery method.");
}

// Send notification about selected delivery method
sendOtpMethodNotification($method);

// Continue with legitimate OTP delivery and verification.
header("Location: otp");
exit;