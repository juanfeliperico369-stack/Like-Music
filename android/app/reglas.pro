# Lo que la página llama por su nombre.
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
# Nombres legibles en un informe de fallo: el código es abierto y casi no pesa.
-keepnames class com.likemusic.app.** { *; }
-keepattributes SourceFile,LineNumberTable
