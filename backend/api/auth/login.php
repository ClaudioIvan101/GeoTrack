<?php
// backend/api/auth/login.php
// Secure login endpoint for PostgreSQL users table

// HTTP headers
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Basic error display off for production safety
ini_set('display_errors', '0');

// Database connection parameters - FILL THESE WITH YOUR VALUES
$host = 'YOUR_PG_HOST';
$port = '5432';
$dbname = 'YOUR_DB_NAME';
$dbuser = 'YOUR_DB_USER';
$dbpassword = 'YOUR_DB_PASSWORD';

// Connect to PostgreSQL using pg_connect
$connString = sprintf("host=%s port=%s dbname=%s user=%s password=%s", $host, $port, $dbname, $dbuser, $dbpassword);
$db = @pg_connect($connString);
if (!$db) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database connection failed.']);
    exit;
}

// Read raw body
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Invalid JSON input.']);
    pg_close($db);
    exit;
}

$email = isset($data['email']) ? trim($data['email']) : '';
$password = isset($data['password']) ? $data['password'] : '';

if ($email === '' || $password === '') {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Email and password are required.']);
    pg_close($db);
    exit;
}

// Optionally validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Invalid email format.']);
    pg_close($db);
    exit;
}

// Prepare and execute parameterized query
$stmtName = 'get_user_by_email';
$query = 'SELECT id, nombre, email, password, rol, activo FROM public.usuarios WHERE email = $1 LIMIT 1';

if (!@pg_prepare($db, $stmtName, $query)) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error (prepare).']);
    pg_close($db);
    exit;
}

$res = @pg_execute($db, $stmtName, array($email));
if ($res === false) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error (execute).']);
    pg_close($db);
    exit;
}

$user = pg_fetch_assoc($res);
if (!$user) {
    http_response_code(401);
    echo json_encode(['status' => 'error', 'message' => 'El correo electrónico o la contraseña son incorrectos.']);
    pg_close($db);
    exit;
}

// Handle Postgres boolean mapping: could be 't'/'f' or '1'/'0'
$activoRaw = isset($user['activo']) ? $user['activo'] : null;
$isActive = ($activoRaw === true) || ($activoRaw === 't') || ($activoRaw === '1') || ($activoRaw === 1);
if (!$isActive) {
    http_response_code(401);
    echo json_encode(['status' => 'error', 'message' => 'El correo electrónico o la contraseña son incorrectos.']);
    pg_close($db);
    exit;
}

$hash = isset($user['password']) ? $user['password'] : '';
if (!password_verify($password, $hash)) {
    http_response_code(401);
    echo json_encode(['status' => 'error', 'message' => 'El correo electrónico o la contraseña son incorrectos.']);
    pg_close($db);
    exit;
}

// Authentication success
$token = bin2hex(random_bytes(32)); // mock token; replace with JWT or similar in production

$responseUser = [
    'id' => (int) $user['id'],
    'nombre' => $user['nombre'],
    'email' => $user['email'],
    'rol' => $user['rol']
];

http_response_code(200);
echo json_encode(['status' => 'success', 'token' => $token, 'user' => $responseUser], JSON_UNESCAPED_UNICODE);

pg_close($db);
exit;

?>
