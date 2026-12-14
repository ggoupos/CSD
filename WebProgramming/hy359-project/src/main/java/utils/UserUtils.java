package utils;

import models.User;

import java.sql.*;

public class UserUtils {
    @SuppressWarnings("DuplicatedCode")
    public static int AddUser(User user) throws SQLException, ClassNotFoundException {
        Connection con = DatabaseUtils.getConnection();
        PreparedStatement stmt = con.prepareStatement(
                "INSERT INTO users SET " +
                        "username = ?, " +
                        "password = ?, " +
                        "firstName = ?, " +
                        "lastName = ?, " +
                        "email = ?, " +
                        "birthDate = ?, " +
                        "gender = ?, " +
                        "country = ?, " +
                        "city = ?, " +
                        "address = ?, " +
                        "websiteUrl = ?, " +
                        "job = ?, " +
                        "phone = ?, " +
                        "latitude = ?, " +
                        "longitude = ?",
                Statement.RETURN_GENERATED_KEYS
        );

        int colIndex = 0;
        stmt.setString(++colIndex, user.username);
        stmt.setString(++colIndex, user.password);
        stmt.setString(++colIndex, user.firstName);
        stmt.setString(++colIndex, user.lastName);
        stmt.setString(++colIndex, user.email);
        stmt.setString(++colIndex, user.birthDate);
        stmt.setString(++colIndex, user.gender);
        stmt.setString(++colIndex, user.country);
        stmt.setString(++colIndex, user.city);
        stmt.setString(++colIndex, user.address);
        stmt.setString(++colIndex, user.websiteUrl);
        stmt.setString(++colIndex, user.job);
        stmt.setString(++colIndex, user.phone);
        stmt.setString(++colIndex, user.latitude);
        stmt.setString(++colIndex, user.longitude);

        stmt.executeUpdate();

        ResultSet rs = stmt.getGeneratedKeys();
        rs.next();
        return rs.getInt(1);
    }

    @SuppressWarnings("DuplicatedCode")
    public static void UpdateUser(int id, User user) throws SQLException, ClassNotFoundException {
        Connection con = DatabaseUtils.getConnection();
        PreparedStatement stmt = con.prepareStatement("UPDATE users SET " +
                "password = ?, " +
                "firstName = ?, " +
                "lastName = ?, " +
                "birthDate = ?, " +
                "gender = ?, " +
                "country = ?, " +
                "city = ?, " +
                "address = ?, " +
                "websiteUrl = ?, " +
                "job = ?, " +
                "phone = ?, " +
                "latitude = ?, " +
                "longitude = ? " +
                "WHERE id = ?");

        int colIndex = 0;
        stmt.setString(++colIndex, user.password);
        stmt.setString(++colIndex, user.firstName);
        stmt.setString(++colIndex, user.lastName);
        stmt.setString(++colIndex, user.birthDate);
        stmt.setString(++colIndex, user.gender);
        stmt.setString(++colIndex, user.country);
        stmt.setString(++colIndex, user.city);
        stmt.setString(++colIndex, user.address);
        stmt.setString(++colIndex, user.websiteUrl);
        stmt.setString(++colIndex, user.job);
        stmt.setString(++colIndex, user.phone);
        stmt.setString(++colIndex, user.latitude);
        stmt.setString(++colIndex, user.longitude);
        stmt.setInt(++colIndex, id);

        stmt.executeUpdate();
    }
}
