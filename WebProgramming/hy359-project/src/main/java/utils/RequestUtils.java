/*
 * To change this license header, choose License Headers in Project Properties.
 * To change this template file, choose Tools | Templates
 * and open the template in the editor.
 */
package utils;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

import java.io.IOException;

/**
 *
 * @author micha
 */
public class RequestUtils {
    public static String getRequestBody(HttpServletRequest request) throws IOException{
		StringBuilder buffer = new StringBuilder();
		String line;
		while ((line = request.getReader().readLine()) != null) {
			buffer.append(line);
		}
        return buffer.toString();
	}

    public static String getCookieValue(HttpServletRequest request, String name) {
		Cookie[] cookies = request.getCookies();
		if (cookies == null) return null;

		for (Cookie cookie : cookies) {
			if (cookie.getName().equals(name))
				return cookie.getValue();
		}

		return null;
	}


		public static boolean isAdmin(HttpServletRequest request){
			String type = RequestUtils.getCookieValue(request, "endpoint");
			return type!=null && type.equals("admin");
		}

}
