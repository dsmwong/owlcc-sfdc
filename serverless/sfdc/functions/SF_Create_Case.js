const got = require("got");

exports.handler = function (context, event, callback) {
  let auth_url = "https://login.salesforce.com/services/oauth2/token";
  let client_id = process.env.SFDC_CLIENT_ID;
  let client_secret = process.env.SFDC_CLIENT_SECRET;
  let username = process.env.SFDC_USERNAME;
  let password = process.env.SFDC_PASSWORD;
  let grant_type = "password";
  console.log("event: " + JSON.stringify(event));
  console.log("context: " + JSON.stringify(context));

  var auth_params = {
    grant_type: grant_type,
    client_id: client_id,
    client_secret: client_secret,
    username: username,
    password: password,
  };

  got
    .post(auth_url, {
      json: true,
      form: true,
      body: auth_params,
    })
    .then(function (response) {
      let token = response.body.access_token;
      console.log(token);
      let create_url =
        "https://" +
        process.env.SFDC_INSTANCE_URL +
        "/services/data/v20.0/sobjects/Case/";

      got
        .post(create_url, {
          json: true,
          headers: { Authorization: "Bearer " + token },
          body: {
            Origin: event.origin,
            Subject: event.subject,
            ContactId: event.contact_id,
          },
        })
        .then(function (response) {
          console.log(response.body);
          callback(null, {
            id: response.body.id,
          });
        })
        .catch(function (error) {
          console.log(error);
          callback(error);
        });
    })
    .catch(function (error) {
      console.log(error);
      callback(error);
    });
};
