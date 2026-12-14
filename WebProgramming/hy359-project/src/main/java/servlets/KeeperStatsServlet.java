package servlets;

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

public class KeeperStatsServlet extends HttpServlet {
    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws IOException {
        String id = RequestUtils.getCookieValue(req, "id");
        String type = RequestUtils.getCookieValue(req, "endpoint");
        if (id == null || !type.equals("keepers")) {
            res.setStatus(403);
            return;
        }

        try (PrintWriter writer = res.getWriter()) {
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("SELECT COUNT(*) AS bookingCount," +
                    "SUM(DATEDIFF(toDate,fromDate)) AS daysHosting," +
                    "AVG(score) AS rating " +
                    "FROM keepers k " +
                    "JOIN bookings b ON k.id = b.keeper_id " +
                    "LEFT JOIN reviews r ON r.booking_id = b.id " +
                    "WHERE keeper_id = ? AND  status = 'finished'");

            stmt.setString(1, id);

            ResultSet rs = stmt.executeQuery();
            rs.next();

            res.setContentType("application/json");
            writer.println(DatabaseUtils.rowToJsonObject(rs));
            res.setStatus(200);

        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }
}
