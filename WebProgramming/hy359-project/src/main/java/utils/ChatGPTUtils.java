package utils;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;

public class ChatGPTUtils {
    public static String chatGPT(String prompt) {
        String url = "https://api.openai.com/v1/chat/completions";
        String apiKey = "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";
        String model = "gpt-3.5-turbo";

        try {
            URL obj = new URL(url);
            HttpURLConnection connection = (HttpURLConnection) obj.openConnection();
            connection.setRequestMethod("POST");
            connection.setRequestProperty("Authorization", "Bearer " + apiKey);
            connection.setRequestProperty("Content-Type", "application/json");


            JsonObject requestBody = new JsonObject();
            requestBody.addProperty("model", model);
            JsonArray messages = new JsonArray();
            JsonObject message = new JsonObject();
            message.addProperty("role", "user");
            message.addProperty("content", prompt);
            messages.add(message);
            requestBody.add("messages", messages);

            // The request body
            connection.setDoOutput(true);
            OutputStreamWriter writer = new OutputStreamWriter(connection.getOutputStream());
            writer.write(requestBody.toString());
            writer.flush();
            writer.close();

            // Response from ChatGPT
            BufferedReader reader = new BufferedReader(new InputStreamReader(connection.getInputStream()));
            StringBuffer responseBuffer = new StringBuffer();

            String line;
            while ((line = reader.readLine()) != null) {
                responseBuffer.append(line);
            }

            reader.close();
            // calls the method to extract the message.
            JsonObject response = new JsonParser().parse(responseBuffer.toString()).getAsJsonObject();
            JsonArray choices = response.get("choices").getAsJsonArray();
            JsonObject choice = choices.get(0).getAsJsonObject();
            JsonObject responseMessage = choice.get("message").getAsJsonObject();
            return responseMessage.get("content").getAsString();

        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

}
