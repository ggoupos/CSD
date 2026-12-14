package servlets;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import models.Pet;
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

public class MessagesServlet extends HttpServlet {
    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws IOException {
        String bookingId = req.getParameter("bookingId");

        String userId = RequestUtils.getCookieValue(req,"id");

        try (PrintWriter writer = res.getWriter()) {
            Connection con = DatabaseUtils.getConnection();

            PreparedStatement stmt = con.prepareStatement("SELECT user_id, dateTime, text " +
                    "FROM messages m " +
                    "JOIN bookings b ON b.id = m.booking_id " +
                    "WHERE is_booking_party(b.id, ?)" +
                    "AND b.id = ?" +
                    "ORDER BY dateTime DESC"
            );

            stmt.setString(1,userId);
            stmt.setString(2,bookingId);


            JsonArray array = new JsonArray();
            ResultSet rs = stmt.executeQuery();
            while (rs.next()) {
                array.add(DatabaseUtils.rowToJsonObject(rs));
            }
            res.setContentType("application/json");
            writer.println(array);

            res.setStatus(200);

        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }
    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws  IOException {
        String userId = RequestUtils.getCookieValue(req, "id");
        String text = req.getParameter("text");
        String bookingId = req.getParameter("bookingId");

        try (PrintWriter out = res.getWriter()){
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("CALL add_message(?,?,?)");

            int colIndex = 0;
            stmt.setString(++colIndex,bookingId);
            stmt.setString(++colIndex,userId);
            stmt.setString(++colIndex,text);

            if (stmt.executeUpdate() == 0) {
                out.println("You are not a member on this conversation");
                res.setStatus(403);
                return;
            }

            res.setStatus(200);
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }
}
