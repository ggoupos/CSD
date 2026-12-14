package servlets;

import jakarta.servlet.ServletException;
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

public class UserServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws ServletException, IOException {
        String id = RequestUtils.getCookieValue(req, "id");
        String type = RequestUtils.getCookieValue(req, "endpoint");

        if (id == null) {
            res.setStatus(403);
            return;
        }

        try (PrintWriter writer = res.getWriter()) {
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("SELECT * FROM users u LEFT JOIN owners USING (id) LEFT JOIN keepers USING (id) WHERE id = ?");
            stmt.setString(1, id);

            ResultSet rs = stmt.executeQuery();
            if (!rs.next()) {
                res.setStatus(404);
                writer.println("Unknown user");
                return;
            }

            res.setContentType("application/json");
            res.getWriter().println(DatabaseUtils.rowToJsonObject(rs));
            res.setStatus(200);
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }
}
