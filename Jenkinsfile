
pipeline {
    agent any

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build') {
            steps {
                sh 'docker build -t coffee-shop .'
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                    docker rm -f coffee-shop || true
                    docker run -d --name coffee-shop -p 8084:80 coffee-shop
                '''
            }
        }
    }
}
