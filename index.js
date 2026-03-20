
import express from 'express';
import path from 'path';
import mongoose from 'mongoose';
import config from './config/index.js';
import { ExpressPeerServer } from 'peer';


var options = {
    debug: true
}

var app = express();


// Start server with graceful shutdown approach for non handled errors/.unhandled rejections
const startServer = async () => {
    try {

        //await database.connect();

        const server = app.listen(config.server.port, () => {
            console.log(`🚀 Server running on port ${config.server.port}`);
            console.log(`🌍 Environment: ${config.server.env}`);
            console.log("Server listening on: http://localhost:%s", config.server.port);

        }).on('error', (err) => {
            console.error('❌ Server Listen error:', err);
            process.exit(1);
        });

        // Graceful shutdown setup

        // Graceful shutdown handler
        const gracefulShutdown = (signal) => {

            console.log(`📡 Received ${signal}. Shutting down gracefully...`);

            server.close((err) => {
                if (err) {
                    console.error('❌ Error during server close:', err);
                    process.exit(1);
                }

                console.log('✅ Server closed successfully');

                // Close database connections
                //mongoose.connection.close(() => {
                //    console.log('✅ Database connection closed');
                //    process.exit(0);
                //});
            });

            // Force close after 30 seconds
            setTimeout(() => {
                console.error('⏰ Forced shutdown after timeout');
                process.exit(1);
            }, 30000);
        };

        // Listen for shutdown signals
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

        process.on('SIGINT', () => gracefulShutdown('SIGINT'));

        // Handle uncaught exceptions
        process.on('uncaughtException', (err) => {
            console.error('💥 Uncaught Exception:', err);
            gracefulShutdown('uncaughtException');
        });

        process.on('ER', (reason) => {
            console.error('💥 Unhandled Rejection:', reason);
            gracefulShutdown('unhandledRejection');
        });


        
        process.on('unhandledRejection', (reason) => {
            console.error('💥 Unhandled Rejection:', reason);
            gracefulShutdown('unhandledRejection');
        });


        app.use('/', express.static("wwwroot"));
        app.use('/api', ExpressPeerServer(server, options));

    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};




startServer();






