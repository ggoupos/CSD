package servlets;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import models.Booking;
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

public class BookingsServlet extends HttpServlet {
    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws IOException {
        String id = RequestUtils.getCookieValue(req, "id");

        try (PrintWriter writer = res.getWriter()) {
            Connection con = DatabaseUtils.getConnection();

            PreparedStatement stmt = con.prepareStatement("CALL get_bookings(?)");

            stmt.setString(1,id);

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

    protected void doPut(HttpServletRequest req, HttpServletResponse res) throws IOException {
        String id = RequestUtils.getCookieValue(req, "id");

        Gson gson = new Gson();
        Booking booking = gson.fromJson(req.getReader(), Booking.class);

        try (PrintWriter out = res.getWriter()){
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("CALL set_booking_status(?,?,?)");

            stmt.setString(1,id);
            stmt.setString(2,booking.id);
            stmt.setString(3,booking.status);


            if(stmt.executeUpdate() == 0){
                out.println(("You do not have permission to change status"));
                res.setStatus(403);
            }

            res.setStatus(200);
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }

    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws IOException {
        String id = RequestUtils.getCookieValue(req, "id");
        String type = RequestUtils.getCookieValue(req, "endpoint");
        if(type==null || !type.equals("owners")){
            res.setStatus(403);
            return;
        }
        Gson gson = new Gson();
        Booking booking = gson.fromJson(req.getReader(), Booking.class);


        try (PrintWriter out = res.getWriter()) {
            Connection con = DatabaseUtils.getConnection();

            PreparedStatement stmt = con.prepareStatement("CALL add_booking(?,?,?,?,?)");

            stmt.setString(1,booking.keeper_id);
            stmt.setString(2,id);
            stmt.setString(3,booking.fromDate);
            stmt.setString(4,booking.toDate);
            stmt.setString(5,booking.notes);


            if(stmt.executeUpdate()==0) {
                res.setStatus(400);
                out.println("Owners has already a pending request or keeper not available");
                return;
            }

            res.setStatus(200);
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(KeeperServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }
}
