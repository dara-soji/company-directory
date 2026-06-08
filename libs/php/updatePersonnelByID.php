<?php

// example use from browser
// http://localhost/companydirectory/libs/php/updatePersonnelByID.php?id=1&firstName=Test&lastName=User&jobTitle=Tester&email=test@example.com&departmentID=1

ini_set('display_errors', 'On');
error_reporting(E_ALL);

$executionStartTime = microtime(true);

include("config.php");

header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');

try {

    $conn = new mysqli($cd_host, $cd_user, $cd_password, $cd_dbname, $cd_port, $cd_socket);

} catch (mysqli_sql_exception $e) {

    $output['status']['code'] = "300";
    $output['status']['name'] = "Database connection failed.";
    $output['status']['description'] = $e->getMessage();
    $output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
    $output['data'] = [];

    echo json_encode($output);

    exit;
}

try {

    $query = $conn->prepare('UPDATE `personnel` SET `firstName` = ?, `lastName` = ?, `jobTitle` = ?, `email` = ?, `departmentID` = ? WHERE `id` = ?');

} catch (mysqli_sql_exception $e) {

    $output['status']['code'] = "400";
    $output['status']['name'] = "SQL statement failed.";
    $output['status']['description'] = $e->getMessage();
    $output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
    $output['data'] = [];

    echo json_encode($output);

    exit;
}

$query->bind_param("ssssii", $_REQUEST['firstName'], $_REQUEST['lastName'], $_REQUEST['jobTitle'], $_REQUEST['email'], $_REQUEST['departmentID'], $_REQUEST['id']);
$query->execute();

$output['status']['code'] = "200";
$output['status']['name'] = "ok";
$output['status']['description'] = "success";
$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
$output['data'] = [];

echo json_encode($output);

mysqli_close($conn);
