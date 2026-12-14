package servlets;

import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import utils.ChatGPTUtils;
import utils.RequestUtils;
import java.io.IOException;
import java.io.PrintWriter;


public class ChatGPTServlet extends HttpServlet {
    protected void doPost(HttpServletRequest req, HttpServletResponse res) throws IOException {

        String type = RequestUtils.getCookieValue(req, "endpoint");
        if(type==null || !type.equals("keepers")){
            res.setStatus(403);
            return;
        }

        PrintWriter out = res.getWriter();
        String prompt = RequestUtils.getRequestBody(req);
        String answer = ChatGPTUtils.chatGPT(prompt);

        out.println(answer);
        res.setStatus(200);

    }
}
