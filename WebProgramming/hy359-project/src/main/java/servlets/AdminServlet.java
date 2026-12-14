package servlets;


import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import utils.DatabaseUtils;
import utils.RequestUtils;

import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.logging.Level;
import java.util.logging.Logger;

public class AdminServlet extends HttpServlet {

    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws IOException {
        if (!RequestUtils.isAdmin(req)){
            res.setStatus(403);
            return;
        }

        try (PrintWriter writer = res.getWriter()) {
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement userStatement = con.prepareStatement("SELECT username, firstName, lastName FROM users");
            PreparedStatement statStatement = con.prepareStatement("SELECT " +
                    "(SELECT COUNT(*) FROM pets WHERE type = 'dog') AS dogCount, " +
                    "(SELECT COUNT(*) FROM pets WHERE type = 'cat') AS catCount, " +
                    "(SELECT SUM(price) FROM bookings WHERE status = 'finished') AS income, " +
                    "(SELECT COUNT(*) FROM keepers) AS keeperCount, +" +
                    "(SELECT COUNT(*) FROM owners) AS ownerCount");

            ResultSet statResultSet = statStatement.executeQuery();
            statResultSet.next();
            JsonObject statResults = DatabaseUtils.rowToJsonObject(statResultSet);

            JsonArray users = new JsonArray();
            statResults.add("users", users);

            ResultSet userResultSet = userStatement.executeQuery();
            while (userResultSet.next()){
                users.add(DatabaseUtils.rowToJsonObject(userResultSet));
            }

            res.setContentType("application/json");
            writer.println(statResults);
            res.setStatus(200);
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }

    protected void doDelete(HttpServletRequest req, HttpServletResponse res) throws IOException {
        if (!RequestUtils.isAdmin(req)){
            res.setStatus(403);
            return;
        }
        String username = req.getParameter("username");

        try (PrintWriter writer = res.getWriter()) {
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("DELETE FROM users WHERE username = ?");
            stmt.setString(1, username);

            int deletedRows = stmt.executeUpdate();
            if (deletedRows == 0) {
                res.setStatus(404);
                writer.println("No users found");
                return;
            }

            res.setStatus(200);
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }
}
