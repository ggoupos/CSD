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

public class AvailableKeepersServlet extends HttpServlet {
    protected void doGet(HttpServletRequest req, HttpServletResponse res) throws IOException {
        String id = RequestUtils.getCookieValue(req, "id");
        String type = RequestUtils.getCookieValue(req, "endpoint");
        if(type==null || !type.equals("owners")){
            res.setStatus(403);
            return;
        }

        try (PrintWriter writer = res.getWriter()) {
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("call get_available_keepers(?,?,?)");

            stmt.setString(1, id);
            stmt.setString(2, req.getParameter("fromDate"));
            stmt.setString(3, req.getParameter("toDate"));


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
}
