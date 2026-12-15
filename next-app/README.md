# Campus Complaint Management System Documentation

Campus Complaint Management System is build for one Administration and Students where a student can submit complaint and view current status of complaint via uuid. The app check for required details on both frontend and backend. There is an /admin page when normal user try to go to addmin page they will be directly redirect to /admin-error page showing error 403 to login first. My app manualy add one admin in database (more details are blow). When an admin enter their username and password on /admin/login page and click enter on backend the app will check if they have entered correct details. If the details are correct a cookie will be send to thier browser which will make them login.

## How to run the app?
Before running the app you will make sure that there is nodejs installed on your computer then run these commands

### First of all create .env file in next-app folder


```bash
# first check if the node is installed on your system
node -v
npm -v

#Got to next-app
cd next-app

#Installed third party libraries
npm install

```