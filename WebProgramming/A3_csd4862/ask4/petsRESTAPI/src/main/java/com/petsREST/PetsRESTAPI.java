/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.petsREST;

import com.google.gson.Gson;
import com.mycompany.spark_laptops.StandardResponse;
import database.tables.EditPetOwnersTable;
import database.tables.EditPetsTable;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.logging.Level;
import java.util.logging.Logger;
import mainClasses.Pet;
import static spark.Spark.delete;
import static spark.Spark.get;
import static spark.Spark.post;
import static spark.Spark.put;

/**
 *
 * @author deykalion
 */
public class PetsRESTAPI {

    public static void main(String[] args) {

        EditPetsTable ept = new EditPetsTable();
        EditPetOwnersTable epot = new EditPetOwnersTable();

        get("/pets/:type/:breed", (request, response) -> {
            response.type("application/json");
            ArrayList<Pet> petswithType = new ArrayList<Pet>();
            String type = request.params(":type");
            String breed = request.params(":breed");
            String fromWeight = request.queryParams("fromWeight");
            String toWeight = request.queryParams("toWeight");

            if (fromWeight != null && Double.parseDouble(fromWeight) <= 0 || toWeight != null && Double.parseDouble(toWeight) <= 0) {
                response.status(400);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("Error: Weights must be positive!")));
            }

            if (fromWeight != null && toWeight != null && Double.parseDouble(fromWeight) > Double.parseDouble(toWeight)) {
                response.status(400);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("Error: fromWeight must be smaller than toWeight!")));
            }

            try {
                if (fromWeight == null)
                    fromWeight = "weight";
                if (toWeight == null)
                    toWeight = "weight";
                if ("all".equals(breed))
                    breed = "breed";
                else {
                    breed = "'" + breed + "'";
                }

                response.status(200);
                return ept.getAllPets(type, breed, fromWeight, toWeight);

            } catch (SQLException ex) {
                Logger.getLogger(PetsRESTAPI.class.getName()).log(Level.SEVERE, null, ex);
                response.status(500);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("SQL Error")));
            }

        });

        post("/pet", (request, response) -> {
            response.type("application/json");
            Pet p = new Gson().fromJson(request.body(), Pet.class);
            int petId_length = String.valueOf(p.getPet_id()).length();
            String ownerExists = epot.existsOwner(String.valueOf(p.getOwner_id()));

            if (petId_length != 10) {
                response.status(400);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("Error: pet_id must be 10 digits!")));
            }
            if (ownerExists == null) {
                response.status(400);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("Error: Pet Owner does not exists!")));
            }
            if (p.getWeight() <= 0) {
                response.status(400);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("Error: Weight must be greater than 0!")));
            }
            if (p.getBirthyear() <= 2000) {
                response.status(400);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("Error: Birthyear must be greater than 2000!")));
            }
            if (!p.getPhoto().startsWith("http")) {
                response.status(400);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("Error: photo must start with 'http'!")));
            }

            ept.createNewPet(p);
            response.status(200);
            return new Gson().toJson(new StandardResponse(new Gson().toJson("Pet Added!")));


        });

        put("/petWeight/:pet_id/:weight", (request, response) -> {
            response.type("application/json");
            String pet_id = request.params(":pet_id");
            String weight = request.params(":weight");

            if (weight != null && Double.parseDouble(weight) <= 0) {
                response.status(400);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("Error: Weight must be positive!")));
            }

            if (ept.getPetId(pet_id) == null) {
                response.status(400);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("Error: pet_id must be valid!")));
            }

            ept.updatePetWeight(pet_id, Double.parseDouble(weight));
            response.status(200);
            return new Gson().toJson(new StandardResponse(new Gson().toJson("Pet Updated!")));
        });

        delete("/petDeletion/:pet_id", (request, response) -> {
            response.type("application/json");
            String pet_id = request.params(":pet_id");

            try {
                if (ept.getPetId(pet_id) == null) {
                    response.status(400);
                    return new Gson().toJson(new StandardResponse(new Gson().toJson("Error: pet_id must be valid!")));
                }
            } catch (SQLException ex) {
                Logger.getLogger(PetsRESTAPI.class.getName()).log(Level.SEVERE, null, ex);
                response.status(500);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("SQL Error")));
            } catch (ClassNotFoundException ex) {
                Logger.getLogger(PetsRESTAPI.class.getName()).log(Level.SEVERE, null, ex);
            }

            try {
                ept.deletePet(pet_id);
            } catch (SQLException ex) {
                Logger.getLogger(PetsRESTAPI.class.getName()).log(Level.SEVERE, null, ex);
                response.status(500);
                return new Gson().toJson(new StandardResponse(new Gson().toJson("SQL Error")));
            } catch (ClassNotFoundException ex) {
                Logger.getLogger(PetsRESTAPI.class.getName()).log(Level.SEVERE, null, ex);
            }
            response.status(200);
            return new Gson().toJson(new StandardResponse(new Gson().toJson("Pet Deleted!")));
        });
    }

}
