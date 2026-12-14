/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package servlets;

import database.tables.EditPetOwnersTable;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.PrintWriter;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import mainClasses.JSON_Converter;
import mainClasses.PetOwner;

/**
 *
 * @author deykalion
 */
public class SaveOwnerProfile extends HttpServlet {

    /**
     * Processes requests for both HTTP <code>GET</code> and <code>POST</code>
     * methods.
     *
     * @param request servlet request
     * @param response servlet response
     * @throws ServletException if a servlet-specific error occurs
     * @throws IOException if an I/O error occurs
     */
    protected void processRequest(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("text/html;charset=UTF-8");
        try (PrintWriter out = response.getWriter()) {
            /* TODO output your page here. You may use following sample code. */
            out.println("<!DOCTYPE html>");
            out.println("<html>");
            out.println("<head>");
            out.println("<title>Servlet SaveOwnerProfile</title>");
            out.println("</head>");
            out.println("<body>");
            out.println("<h1>Servlet SaveOwnerProfile at " + request.getContextPath() + "</h1>");
            out.println("</body>");
            out.println("</html>");
        }
    }

    // <editor-fold defaultstate="collapsed" desc="HttpServlet methods. Click on the + sign on the left to edit the code.">
    /**
     * Handles the HTTP <code>GET</code> method.
     *
     * @param request servlet request
     * @param response servlet response
     * @throws ServletException if a servlet-specific error occurs
     * @throws IOException if an I/O error occurs
     */
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        processRequest(request, response);
    }

    /**
     * Handles the HTTP <code>POST</code> method.
     *
     * @param request servlet request
     * @param response servlet response
     * @throws ServletException if a servlet-specific error occurs
     * @throws IOException if an I/O error occurs
     */
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        BufferedReader reader = request.getReader();
        JSON_Converter converter = new JSON_Converter();
        String jsonData = converter.getJSONFromAjax(reader);

        System.out.println("Json data: " + jsonData);
        // Process the JSON data and update the pet owner profile
        try {

            EditPetOwnersTable epot = new EditPetOwnersTable();
            PetOwner petOwner = epot.jsonToPetOwner(jsonData);
            epot.updatePetOwner(petOwner.getUsername(),
                    petOwner.getEmail(),
                    petOwner.getPassword(),
                    petOwner.getFirstname(),
                    petOwner.getLastname(),
                    petOwner.getBirthdate(),
                    petOwner.getGender(),
                    petOwner.getJob(),
                    petOwner.getCountry(),
                    petOwner.getCity(),
                    petOwner.getAddress(),
                    petOwner.getLat(),
                    petOwner.getLon(),
                    petOwner.getTelephone(),
                    petOwner.getPersonalpage());
            // Send a success response
            PrintWriter out = response.getWriter();
            out.println("success");
            System.out.println("success");
            response.setStatus(200);


        } catch (Exception e) {
            // Handle exceptions and send an error response if needed
            e.printStackTrace();
            response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Failed to update profile");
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
