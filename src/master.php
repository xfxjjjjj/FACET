<?php

session_start();

$return_data_object = array();

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

function server_connect() { // connetion with server, returns the mysqli object ($conn) and a connection report saying whether connection failed or not
    global $return_data_object;
    
    $servername = "localhost";
    $username = "root";
    $password = "root";
    $dbname = "pool";

    $conn = mysqli_connect($servername, $username, $password, $dbname);

    if ($conn == False){ // debug report
        $return_data_object["connection_report"] = "connection failed: ".mysqli_connect_error();
        echo_rdo();
    } else {
        $return_data_object["connection_report"] = "connection successful";
        return $conn;
    }
}
 
function echo_rdo(){ // returns the data object and kills script
    global $return_data_object;

    $return_data_object_json = json_encode($return_data_object);
    echo $return_data_object_json;
    die;
}

function read_date($JS_date_input){
    $date_array = json_decode($JS_date_input);
    $date_string = $date_array[2]."-".$date_array[1]."-".$date_array[0];
    return $date_string;
}

function read_user_ids_for_personal_bests_table($mysqli_o){ // $row in the form forename, surname, userid
    $user_ids = array();
    while ($row = $mysqli_o->fetch_row()){
        $user_ids[ucfirst($row[0])." ".ucfirst($row[1])] = $row[2];
    }

    $return_data_object['user_ids'] = $user_ids;
}

// function get_name($user_id){
//     $name_query = "SELECT `Forename`, `Surname` FROM `Users` WHERE `user_id` = '".$user_id."';";
//     $name_mysqli_o = mysqli_query($connection, $name_query);
//     $name_array = $name_mysqli_o->fetch_row();
//     return $name_array;
// }

function log_out_from_session(){
    $_SESSION["login_status"] = "logged_out";
    $_SESSION['privilege'] = "";
    $_SESSION['username'] = "";
    session_destroy();
    $return_data_object['result'] = "Success";
    echo_rdo();
}

// =========================================================================================================

$connection = server_connect();

$action = $_POST['action'];
switch ($action){  
    case "ping": // test connection on page load
        echo_rdo();
        break;

    case "log_out":
        $_SESSION["login_status"] = "logged_out";
        $_SESSION['privilege'] = "";
        $_SESSION['username'] = "";
        session_destroy();
        $return_data_object['result'] = "Success";
        echo_rdo();
        die;

    default:
        echo $action;
        break;
};