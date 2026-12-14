package utils;

import com.google.gson.JsonObject;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;

public class DatabaseUtils {
    
    private static final String url = "jdbc:mysql://192.168.0.4";
    private static final String databaseName = "hy359_project";
    private static final int port = 3306;
    private static final String username = "api";
    private static final String password = "api";


    public static Connection getConnection() throws SQLException, ClassNotFoundException {
        Class.forName("com.mysql.jdbc.Driver");
        return DriverManager.getConnection(url + ":" + port + "/" + databaseName, username, password);
    }

    public static void printRow(ResultSet rs) throws SQLException {
        ResultSetMetaData metadata = rs.getMetaData();
        int columnCount = metadata.getColumnCount();

        for (int i = 1; i <= columnCount; i++) {
            String name = metadata.getColumnName(i);
            String value = rs.getString(i);
            System.out.println(name + " " + value);
        }
    }

    public static JsonObject rowToJsonObject(ResultSet rs) throws SQLException {
        ResultSetMetaData metadata = rs.getMetaData();
        int columnCount = metadata.getColumnCount();

        JsonObject object = new JsonObject();
        for (int i = 1; i <= columnCount; i++) {
            String name = metadata.getColumnName(i);
            String value = rs.getString(i);
            object.addProperty(name,value);
        }
        return object;
    }
//    public static JsonObjectBuilder rowToJsonBuilder(ResultSet rs) throws SQLException {
//        ResultSetMetaData metadata = rs.getMetaData();
//        int columnCount = metadata.getColumnCount();
//
//        JsonObjectBuilder builder =  Json.createObjectBuilder();
//        for (int i = 1; i <= columnCount; i++) {
//            String name = metadata.getColumnName(i);
//            String value = rs.getString(i);
//            builder.add(name,value);
//        }
//        return builder;
//    }
}
