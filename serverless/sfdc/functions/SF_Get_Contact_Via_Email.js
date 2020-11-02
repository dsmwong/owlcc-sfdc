// Calls Send Grid Email Validation API
const got = require("got");
exports.handler = function (context, event, callback) {
  const response = new Twilio.Response();
  let email = event.email;

  let auth_url = "https://login.salesforce.com/services/oauth2/token";
  let client_id = process.env.SFDC_CLIENT_ID;
  let client_secret = process.env.SFDC_CLIENT_SECRET;
  let username = process.env.SFDC_USERNAME;
  let password = process.env.SFDC_PASSWORD;
  let grant_type = "password";
  let query_url =
    "https://" + process.env.SFDC_INSTANCE_URL + "/services/data/v20.0/query/";

  let query =
    "SELECT Id,Contact.Account.Name,Contact.email,ReportsTo.Member_ID__c,line_user_id__c,ReportsTo.Name,FirstName,Member_ID__c,LastName,Phone,AssistantName,AssistantPhone,LoyaltyTier__c,LoyaltyPoints__c,CreatedDate,(select id, CaseNumber, subject, owner.alias from Cases where Status != 'Closed'),(select id, ActivityDate from Tasks where Status != 'Completed') FROM Contact WHERE ";

  let query_lookup = "email = '" + email + "'";
  query = query + query_lookup;
  console.log(query);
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
      got(query_url, {
        query: { q: query },
        json: true,
        headers: { Authorization: "Bearer " + token },
      })
        .then(function (response) {
          if (response.body.records && response.body.records.length > 0) {
            const ReportsTo = response.body.records[0].ReportsTo;
            let caseNumber =
              response.body.records[0].Cases.records[0].CaseNumber;
            let caseID;
            if (response.body.records[0].line_user_id__c !== "") {
              contact = response.body.records[0].line_user_id__c;
            } else {
              contact = response.body.records[0].phone;
            }
            callback(null, {
              contact_id: response.body.records[0].Id,
              first_name: response.body.records[0].FirstName,

              member_id: response.body.records[0].Member_ID__c,
              last_name: response.body.records[0].LastName,
              account: response.body.records[0].Account
                ? response.body.records[0].Account.Name
                : "",
              phone: response.body.records[0].Phone,
              cases: response.body.records[0].Cases,
              CaseNumber: caseNumber,
              caseID: caseID,
            });
          } else {
            console.log("no contact found:" + JSON.stringify(response.body));
            callback(null, {
              points: 0,
            });
          }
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

/**

        const response = new Twilio.Response();
    var s = JSON.stringify(event);
    let email = s[0].email;
    let emailevent = s[0].event;
    let timestamp = s[0].timestamp;
    console.log(email + " " + emailevent + " " + timestamp);
    **/
