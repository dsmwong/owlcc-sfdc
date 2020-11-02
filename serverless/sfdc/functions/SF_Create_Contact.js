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
        "/services/data/v20.0/sobjects/Contact/";

      // for demonstration purposes we create some loyalty points for a new user
      let points = Math.round(50000 + 500000 * Math.random());
      let memberID = Math.round(50000 + 500000 * Math.random());
      let tier =
        points < 100000
          ? "Blue"
          : points < 250000
          ? "Silver"
          : points < 350000
          ? "Gold"
          : "Platinum";
      let first_name = event.first_name;
      let last_name = event.last_name;
      let account_name = event.account_name;
      let phone = event.contact;
      let line_id = "";
      if (account_name === "BLANK") {
        account_name = process.env.SF_ACCOUNT_ID;
      }
      let contact = event.contact;
      if (event.contact.includes("line")) {
        phone = "";
        MobilePhone = "";
        line_id = event.contact;
      }
      let member = event.member;
      if (member) {
        if (isNaN(member)) {
          let name = member.split(" ");
          first_name = name[0];
          if (name.length > 1) {
            last_name = name[1];
          } else {
            last_name = "Unknown";
          }
        }
      }
      got
        .post(create_url, {
          json: true,
          headers: { Authorization: "Bearer " + token },
          body: {
            FirstName: first_name,
            LastName: last_name,
            Email: event.email,
            MobilePhone: event.contact,
            Phone: phone,
            AccountId: account_name,
            LoyaltyPoints__c: points,
            LoyaltyTier__c: tier,
            line_user_id__c: line_id,
            member_id__c: memberID,
          },
        })
        .then(function (response) {
          callback(null, {
            resp: response.body,
            points: points,
          });
        })
        .catch(function (error) {
          console.log(error);
          console.log(error.body);
          callback(error);
        });
    })
    .catch(function (error) {
      console.log(error);
      callback(error);
    });
};
