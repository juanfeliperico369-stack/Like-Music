package com.likemusic.app;

import android.content.ContentUris;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Size;
import java.io.IOException;

/** Carátula que viene dentro del archivo. */
final class Arte {
    private Arte() { }

    static Bitmap leer(Context c, long id, int lado) {
        Uri u = ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id);
        try {
            if (Build.VERSION.SDK_INT >= 29) return c.getContentResolver().loadThumbnail(u, new Size(lado, lado), null);
            MediaMetadataRetriever r = new MediaMetadataRetriever();
            try {
                r.setDataSource(c, u); byte[] b = r.getEmbeddedPicture(); if (b == null) return null;
                BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true; BitmapFactory.decodeByteArray(b, 0, b.length, o);
                o.inSampleSize = Math.max(1, Math.min(o.outWidth, o.outHeight) / lado); o.inJustDecodeBounds = false;
                return BitmapFactory.decodeByteArray(b, 0, b.length, o);
            } finally { r.release(); }
        } catch (IOException | RuntimeException e) { return null; }
    }
}
