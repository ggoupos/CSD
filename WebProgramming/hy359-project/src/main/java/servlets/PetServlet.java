package servlets;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import models.Pet;
import utils.DatabaseUtils;
import utils.RequestUtils;

import java.io.IOException;
import java.io.PrintWriter;
import java.sql.*;
import java.util.logging.Level;
import java.util.logging.Logger;

public class PetServlet extends HttpServlet {

    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws  IOException {
        String id = RequestUtils.getCookieValue(req, "id");
        String type = RequestUtils.getCookieValue(req, "endpoint");

        if (id == null && !type.equals("owners")) {
            res.setStatus(403);
            return;
        }
        Gson gson = new Gson();
        Pet pet = gson.fromJson(req.getReader(), Pet.class);

        try {
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement(
                    "INSERT INTO pets SET " +
                            "name = ?, " +
                            "type = ?, " +
                            "breed = ?, " +
                            "birthYear = ?, " +
                            "weight = ?, " +
                            "description = ?, " +
                            "gender = ?, " +
                            "photoUrl = ?, " +
                            "owner_id = ? "
            );

            int colIndex = 0;
            stmt.setString(++colIndex,pet.name);
            stmt.setString(++colIndex,pet.type);
            stmt.setString(++colIndex,pet.breed);
            stmt.setString(++colIndex,pet.birthYear);
            stmt.setString(++colIndex,pet.weight);
            stmt.setString(++colIndex,pet.description);
            stmt.setString(++colIndex,pet.gender);
            stmt.setString(++colIndex,pet.photoUrl);
            stmt.setString(++colIndex,id);

            stmt.executeUpdate();
            res.setStatus(200);
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }

    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws  IOException {

        String bookingId = req.getParameter("bookingId");
        String id = RequestUtils.getCookieValue(req, "id");
        String type = RequestUtils.getCookieValue(req,"endpoint");
        if(type==null || !type.equals("keepers")){
            res.setStatus(403);
            return;
        }

        try (PrintWriter writer = res.getWriter()){
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("SELECT * " +
                    "FROM bookings b " +
                    "JOIN pets p ON p.owner_id = b.owner_id " +
                    "WHERE b.id = ? " +
                    "AND b.keeper_id = ?;");

            stmt.setString(1,bookingId);
            stmt.setString(2,id);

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
}
