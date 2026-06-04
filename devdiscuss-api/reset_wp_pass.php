<?php
$mysqli = new mysqli("localhost", "root", "");

if ($mysqli->connect_error) {
    die("Connection failed: " . $mysqli->connect_error);
}

$result = $mysqli->query("SHOW DATABASES");
$wp_db = null;

while ($row = $result->fetch_row()) {
    $db = $row[0];
    if (in_array($db, ['information_schema', 'mysql', 'performance_schema', 'sys'])) continue;
    
    $mysqli->select_db($db);
    $check_table = $mysqli->query("SHOW TABLES LIKE 'wp_users'");
    if ($check_table && $check_table->num_rows > 0) {
        $wp_db = $db;
        break;
    }
}

if ($wp_db) {
    $mysqli->select_db($wp_db);
    $users = $mysqli->query("SELECT user_login FROM wp_users ORDER BY ID ASC LIMIT 1");
    if ($users && $users->num_rows > 0) {
        $user = $users->fetch_assoc()['user_login'];
        // Reset password to 'admin123'
        $new_pass = md5('admin123');
        $mysqli->query("UPDATE wp_users SET user_pass = '$new_pass' WHERE user_login = '$user'");
        echo "SUCCESS: Username: $user | Password reset to: admin123 | Database: $wp_db\n";
    } else {
        echo "ERROR: wp_users table found in $wp_db but no users exist.\n";
    }
} else {
    echo "ERROR: Could not find any WordPress database (no wp_users table found).\n";
}
$mysqli->close();
?>
