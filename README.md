
## Installation

### Installing Basic Dependencies

To install the basic dependencies such as node, npm, jq, sponge and docker, navigate to Networks folder and execute the command

```bash
$ ./installDependencies.sh
```
Once the installation is complete, restart the machine.

### Installing Minifab Binary

```bash
$ ./installDependencies.sh bin
```
## Starting the network

Make sure you have installed all the dependencies before following this step, to start the network we have provided a script available inside the Network folder

```bash
$ ./startNetwork.sh
```

## Starting the web application

The web application requires HTTP Basic Authentication credentials. Set both variables before starting it; requests are rejected with `503` if either is missing:

```bash
cd AutoApp
export COFFEE_APP_USERNAME=operator
export COFFEE_APP_PASSWORD='replace-with-a-long-random-secret'
npm start
```

The app binds to `127.0.0.1` by default. Keep that setting for local use. If a reverse proxy must reach the app over the network, set `HOST` to the required interface and put the app behind a TLS-enabled trusted proxy. Do not expose Basic Authentication over plain HTTP.
