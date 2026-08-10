package com.example.movecorefisio.service

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.RingtoneManager
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import com.example.movecorefisio.MainActivity
import com.example.movecorefisio.R
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class MoveCoreMessagingService : FirebaseMessagingService() {

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        super.onMessageReceived(remoteMessage)

        Log.d(TAG, "Mensaje de notificación recibido de Firebase: ${remoteMessage.data}")

        val title = remoteMessage.notification?.title 
            ?: remoteMessage.data["titulo"] 
            ?: "MoveCore Fisio"

        val body = remoteMessage.notification?.body 
            ?: remoteMessage.data["mensaje"] 
            ?: "Tienes una nueva alerta de tu tratamiento."

        val link = remoteMessage.data["link"] ?: "/dashboard"

        sendHeadsUpNotification(title, body, link)
    }

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        Log.d(TAG, "Nuevo Token FCM generado: $token")
        sendTokenToServer(token)
    }

    private fun sendTokenToServer(token: String) {
        val currentUser = FirebaseAuth.getInstance().currentUser
        if (currentUser != null) {
            val db = FirebaseFirestore.getInstance()
            db.collection("usuarios").document(currentUser.uid)
                .update("fcm_token", token)
                .addOnSuccessListener {
                    Log.d(TAG, "Token FCM actualizado en Firestore exitosamente.")
                }
                .addOnFailureListener { e ->
                    Log.w(TAG, "Error actualizando Token FCM en Firestore", e)
                }
        }
    }

    /**
     * Muestra la notificación flotante emergente en pantalla (Heads-Up Banner tipo WhatsApp).
     */
    private fun sendHeadsUpNotification(title: String, messageBody: String, link: String) {
        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
            putExtra("notification_link", link)
        }

        val pendingIntent = PendingIntent.getActivity(
            this, 0, intent,
            PendingIntent.FLAG_ONE_SHOT or PendingIntent.FLAG_IMMUTABLE
        )

        val channelId = CHANNEL_ID
        val defaultSoundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)

        val notificationBuilder = NotificationCompat.Builder(this, channelId)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(messageBody)
            .setAutoCancel(true)
            .setSound(defaultSoundUri)
            .setPriority(NotificationCompat.PRIORITY_HIGH) // ALTA PRIORIDAD PARA BANNER FLOTANTE
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setContentIntent(pendingIntent)

        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        // Crear canal de notificación con la importancia ALTA para Android 8.0+
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "Notificaciones de Rehabilitación y Racha",
                NotificationManager.IMPORTANCE_HIGH // Banner emergente flotante en pantalla
            ).apply {
                description = "Alertas de racha, rutinas asignadas y recordatorios de dolor para pacientes."
                enableVibration(true)
                enableLights(true)
            }
            notificationManager.createNotificationChannel(channel)
        }

        val notificationId = (System.currentTimeMillis() % 10000).toInt()
        notificationManager.notify(notificationId, notificationBuilder.build())
    }

    companion object {
        private const val TAG = "MoveCoreMessaging"
        const val CHANNEL_ID = "movecore_fisio_push_channel"
    }
}
