package servlets;

import com.google.gson.Gson;
import utils.DatabaseUtils;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import models.Availability;

import java.io.IOException;
import java.sql.*;
import java.util.logging.Level;
import java.util.logging.Logger;

public class AvailabilityServlet extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws ServletException, IOException {
        Gson gson = new Gson();
        Availability availability = gson.fromJson(req.getReader(), Availability.class);

        try {
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("SELECT EXISTS(SELECT * FROM users WHERE username = ? OR email = ?) as 'isTaken'");

            stmt.setString(1, availability.username);
            stmt.setString(2, availability.email);

            ResultSet rs = stmt.executeQuery();
            rs.next();

            res.setContentType("application/json");
            res.getWriter().println(DatabaseUtils.rowToJsonObject(rs));
            res.setStatus(200);
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(AvailabilityServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }
}
