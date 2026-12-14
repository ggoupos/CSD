/*
 * To change this license header, choose License Headers in Project Properties.
 * To change this template file, choose Tools | Templates
 * and open the template in the editor.
 */
package servlets;

import com.google.gson.Gson;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import models.Owner;
import utils.DatabaseUtils;
import utils.RequestUtils;
import utils.UserUtils;

import javax.xml.crypto.Data;
import java.io.BufferedWriter;
import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.logging.Level;
import java.util.logging.Logger;

public class OwnerServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws ServletException, IOException {
        String id = RequestUtils.getCookieValue(req, "id");
        String type = RequestUtils.getCookieValue(req, "endpoint");
        if(type==null || !type.equals("owners")){
            res.setStatus(403);
            return;
        }

        try(PrintWriter out = res.getWriter()) {
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("SELECT latitude, longitude FROM users WHERE id = ?");
            stmt.setString(1, id);
            ResultSet rs = stmt.executeQuery();

            if (!rs.next()) {
                res.setStatus(400);
                out.println("Invalid owner");
                return;
            }

            res.setContentType("application/json");
            out.println(DatabaseUtils.rowToJsonObject(rs));
            res.setStatus(200);
        } catch (ClassNotFoundException | SQLException ex) {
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
        Owner owner = gson.fromJson(req.getReader(), Owner.class);

        try {
            int id = UserUtils.AddUser(owner);

            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("INSERT INTO owners SET id = ?");
            stmt.setInt(1, id);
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
        if (id == null) {
            res.setStatus(403);
            return;
        }

        Gson gson = new Gson();
        Owner owner = gson.fromJson(req.getReader(), Owner.class);

        try {
            UserUtils.UpdateUser(Integer.parseInt(id), owner);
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
