package servlets;

import com.google.gson.JsonArray;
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

public class ReviewsServlet extends HttpServlet {

    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws IOException {

        String type = RequestUtils.getCookieValue(req, "endpoint");
        if(type==null || !type.equals("owners")){
            res.setStatus(403);
            return;
        }

        String text = req.getParameter("text");
        String score = req.getParameter("score");
        String bookingId = req.getParameter("bookingId");

        try (PrintWriter out = res.getWriter()){
            Connection con = DatabaseUtils.getConnection();

            PreparedStatement stmt = con.prepareStatement("CALL add_review(?, ?, ?)");

            stmt.setString(1, bookingId);
            stmt.setString(2, text);
            stmt.setString(3, score);

            if(stmt.executeUpdate() == 0) {
                res.setStatus(400);
                out.println("Owners cannot make a review for a booking that is not finished or ID not found");
                return;
            }

            res.setStatus(200);
            res.sendRedirect(req.getContextPath() + "/bookings.html");
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }

    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws IOException {

        String id = RequestUtils.getCookieValue(req, "id");
        String type = RequestUtils.getCookieValue(req, "endpoint");
        if(type==null || !type.equals("keepers")){
            res.setStatus(403);
            return;
        }

        try (PrintWriter out = res.getWriter()){
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("SELECT text,score " +
                    "FROM reviews r " +
                    "JOIN bookings b ON b.id = r.booking_id " +
                    "JOIN keepers k ON k.id = b.keeper_id " +
                    "WHERE keeper_id = ? AND status = 'finished'");

            stmt.setString(1, id);

            stmt.executeQuery();
            JsonArray array = new JsonArray();
            ResultSet rs = stmt.executeQuery();
            while (rs.next()) {
                array.add(DatabaseUtils.rowToJsonObject(rs));
            }

            res.setContentType("application/json");
            out.println(array);
            res.setStatus(200);
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }
}
