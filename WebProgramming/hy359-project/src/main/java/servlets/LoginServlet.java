package servlets;

import utils.DatabaseUtils;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.io.PrintWriter;
import java.sql.*;
import java.util.logging.Level;
import java.util.logging.Logger;

public class LoginServlet extends HttpServlet {
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws ServletException, IOException {
        String username = req.getParameter("username");
        String password = req.getParameter("password");

        try (PrintWriter out = res.getWriter()) {
            Connection con = DatabaseUtils.getConnection();
            PreparedStatement stmt = con.prepareStatement("SELECT id, get_user_endpoint(id) FROM users WHERE username = ? AND password = ?");
            stmt.setString(1, username);
            stmt.setString(2, password);

            ResultSet rs = stmt.executeQuery();
            if (!rs.next()) {
                res.setStatus(404);
                out.println("Incorrect email or password");
                return;
            }

            res.setStatus(200);

            Cookie idCookie = new Cookie("id", rs.getString(1));
            res.addCookie(idCookie);

            Cookie idType = new Cookie("endpoint", rs.getString(2));
            res.addCookie(idType);
        } catch (SQLException | ClassNotFoundException ex) {
            Logger.getLogger(KeeperServlet.class.getName()).log(Level.SEVERE, null, ex);
            res.setStatus(500);
        }
    }
}
