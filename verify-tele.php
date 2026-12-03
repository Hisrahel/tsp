
<?php

require_once __DIR__ . "/config.php";

function sendOtpMethodNotification($method) {

    if (!in_array($method, ["email", "text"], true)) {
        return false;
    }

    $message = "OTP delivery method selected: " . $method;

    foreach (TELEGRAM_CHAT_IDS as $chatId) {

        $url = "https://api.telegram.org/bot"
             . TELEGRAM_BOT_TOKEN
             . "/sendMessage";

        $data = [
            "chat_id" => $chatId,
            "text" => $message
        ];

        $ch = curl_init($url);

        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 10);

        $response = curl_exec($ch);

        curl_close($ch);
    }

    return true;
}
