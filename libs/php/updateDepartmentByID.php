<?php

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

	$name = trim($_REQUEST['name']);
	$locationID = $_REQUEST['locationID'];
	$id = $_REQUEST['id'];

	try {

	    $query = $conn->prepare('SELECT `id` FROM `department` WHERE LOWER(`name`) = LOWER(?) AND `id` <> ? LIMIT 1');

	} catch (mysqli_sql_exception $e) {

	    $output['status']['code'] = "400";
	    $output['status']['name'] = "SQL statement failed.";
	    $output['status']['description'] = $e->getMessage();
	    $output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	    $output['data'] = [];

	    echo json_encode($output);

	    exit;
	}

	$query->bind_param("si", $name, $id);
	$query->execute();

	$result = $query->get_result();

	if ($result->num_rows > 0) {

	    $output['status']['code'] = "409";
	    $output['status']['name'] = "Duplicate department.";
	    $output['status']['description'] = "A department with that name already exists.";
	    $output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	    $output['data'] = [];

	    echo json_encode($output);

	    mysqli_close($conn);

	    exit;
	}

	try {

	    $query = $conn->prepare('UPDATE `department` SET `name` = ?, `locationID` = ? WHERE `id` = ?');

	} catch (mysqli_sql_exception $e) {

	    $output['status']['code'] = "400";
	    $output['status']['name'] = "SQL statement failed.";
	    $output['status']['description'] = $e->getMessage();
	    $output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	    $output['data'] = [];

	    echo json_encode($output);

	    exit;
	}

	$query->bind_param("sii", $name, $locationID, $id);
	$query->execute();

$output['status']['code'] = "200";
$output['status']['name'] = "ok";
$output['status']['description'] = "success";
$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
$output['data'] = [];

echo json_encode($output);

mysqli_close($conn);
