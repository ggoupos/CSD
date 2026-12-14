/*
 * To change this license header, choose License Headers in Project Properties.
 * To change this template file, choose Tools | Templates
 * and open the template in the editor.
 */
package servlets;

import com.google.gson.Gson;

import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.logging.Level;
import java.util.logging.Logger;

import com.google.gson.JsonArray;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import models.Keeper;
import utils.DatabaseUtils;
import utils.RequestUtils;
import utils.UserUtils;

/**
 *
 * @author micha
 */
public class KeeperServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws ServletException, IOException {
        try (PrintWriter writer = res.getWriter()) {
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("SELECT username FROM keepers JOIN users USING (id)");

            JsonArray array = new JsonArray();
            ResultSet rs = stmt.executeQuery();
            while(rs.next()){
                array.add(DatabaseUtils.rowToJsonObject(rs));
            };
            res.setContentType("application/json");
            writer.println(array);
            res.setStatus(200);
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }

    /**
     * Handles the HTTP <code>POST</code> method.
     *
     * @param req servlet request
     * @param res servlet response
     * @throws ServletException if a servlet-specific error occurs
     * @throws IOException if an I/O error occurs
     */
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws ServletException, IOException {
        Gson gson = new Gson();
        Keeper keeper = gson.fromJson(req.getReader(), Keeper.class);

        try {
            int id = UserUtils.AddUser(keeper);

            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("INSERT INTO keepers SET " +
                    "id = ?, " +
                    "isIndoorSpace = ?, " +
                    "isOutdoorSpace = ?, " +
                    "spaceDescription = ?, " +
                    "isCatKeeper = ?, " +
                    "isDogKeeper = ?, " +
                    "catKeepingPrice = ?, " +
                    "dogKeepingPrice = ?");

            int colIndex = 0;
            stmt.setInt(++colIndex, id);
            stmt.setString(++colIndex, keeper.isIndoorSpace);
            stmt.setString(++colIndex, keeper.isOutdoorSpace);
            stmt.setString(++colIndex, keeper.spaceDescription);
            stmt.setString(++colIndex, keeper.isCatKeeper);
            stmt.setString(++colIndex, keeper.isDogKeeper);
            stmt.setString(++colIndex, keeper.catKeepingPrice);
            stmt.setString(++colIndex, keeper.dogKeepingPrice);

            stmt.executeUpdate();
            res.setStatus(200);
        } catch (ClassNotFoundException | SQLException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse res) throws ServletException, IOException {
        String id = RequestUtils.getCookieValue(req, "id");
        String type = RequestUtils.getCookieValue(req, "endpoint");
        if (id == null || !type.equals("keepers")) {
            res.setStatus(403);
            return;
        }

        Gson gson = new Gson();
        Keeper keeper = gson.fromJson(req.getReader(), Keeper.class);

        try {
            UserUtils.UpdateUser(Integer.parseInt(id), keeper);

            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("UPDATE keepers SET " +
                    "isIndoorSpace = ?, " +
                    "isOutdoorSpace = ?, " +
                    "spaceDescription = ?, " +
                    "isCatKeeper = ?, " +
                    "isDogKeeper = ?, " +
                    "catKeepingPrice = ?, " +
                    "dogKeepingPrice = ? " +
                    "WHERE id = ?");

            int colIndex = 0;
            stmt.setString(++colIndex, keeper.isIndoorSpace);
            stmt.setString(++colIndex, keeper.isOutdoorSpace);
            stmt.setString(++colIndex, keeper.spaceDescription);
            stmt.setString(++colIndex, keeper.isCatKeeper);
            stmt.setString(++colIndex, keeper.isDogKeeper);
            stmt.setString(++colIndex, keeper.catKeepingPrice);
            stmt.setString(++colIndex, keeper.dogKeepingPrice);
            stmt.setInt(++colIndex, Integer.parseInt(id));

            res.setStatus(200);
        } catch (ClassNotFoundException | SQLException ex) {
            Logger.getLogger(OwnerServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }

    /**
     * Returns a short description of the servlet.
     *
     * @return a String containing servlet description
     */
    @Override
    public String getServletInfo() {
        return "Short description";
    }// </editor-fold>

}
