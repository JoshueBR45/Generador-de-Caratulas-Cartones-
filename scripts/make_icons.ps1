Add-Type -AssemblyName System.Drawing

$srcPath = Join-Path $PSScriptRoot "..\assets\logo-ant.jpg"
$src = [System.Drawing.Image]::FromFile($srcPath)

$size = 1024

# ----------------------------------------------------
# 1. App Icon (icon.png) - 1024x1024 sobre fondo blanco
# Este es el ícono que muestra Android/iOS en la lista de apps y multitarea
# ----------------------------------------------------
$iconBmp = New-Object System.Drawing.Bitmap($size, $size)
$gIcon = [System.Drawing.Graphics]::FromImage($iconBmp)
$gIcon.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gIcon.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$gIcon.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$gIcon.Clear([System.Drawing.Color]::White)

# Centrar el logo dentro de la zona segura de Android (diámetro ~66% = 676px)
$logoW = 700
$logoH = [int]($logoW * $src.Height / $src.Width)
$logoX = [int](($size - $logoW) / 2)
$logoY = [int](($size - $logoH) / 2)

$gIcon.DrawImage($src, $logoX, $logoY, $logoW, $logoH)

$assetsDir = Join-Path $PSScriptRoot "..\assets"
$iconBmp.Save((Join-Path $assetsDir "icon.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$iconBmp.Save((Join-Path $assetsDir "android-icon-foreground.png"), [System.Drawing.Imaging.ImageFormat]::Png)

# ----------------------------------------------------
# 2. Splash Screen (splash-icon.png) - 1024x1024
# Para la pantalla de carga al abrir la app
# ----------------------------------------------------
$splashBmp = New-Object System.Drawing.Bitmap($size, $size)
$gSplash = [System.Drawing.Graphics]::FromImage($splashBmp)
$gSplash.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gSplash.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$gSplash.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$gSplash.Clear([System.Drawing.Color]::FromArgb(10, 14, 26))

# Tarjeta blanca redondeada en el centro para el splash
$cardW = 720
$cardH = 304
$cardX = [int](($size - $cardW) / 2)
$cardY = [int](($size - $cardH) / 2)

$brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$path = New-Object System.Drawing.Drawing2D.GraphicsPath
$r = 32
$d = $r * 2
$path.AddArc($cardX, $cardY, $d, $d, 180, 90)
$path.AddArc($cardX + $cardW - $d, $cardY, $d, $d, 270, 90)
$path.AddArc($cardX + $cardW - $d, $cardY + $cardH - $d, $d, $d, 0, 90)
$path.AddArc($cardX, $cardY + $cardH - $d, $d, $d, 90, 90)
$path.CloseFigure()
$gSplash.FillPath($brush, $path)

$padX = 36
$padY = 24
$gSplash.DrawImage($src, $cardX + $padX, $cardY + $padY, $cardW - ($padX * 2), $cardH - ($padY * 2))
$splashBmp.Save((Join-Path $assetsDir "splash-icon.png"), [System.Drawing.Imaging.ImageFormat]::Png)

# ----------------------------------------------------
# 3. Favicon (48x48)
# ----------------------------------------------------
$favBmp = New-Object System.Drawing.Bitmap(48, 48)
$gFav = [System.Drawing.Graphics]::FromImage($favBmp)
$gFav.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gFav.Clear([System.Drawing.Color]::White)
$favW = 44
$favH = [int]($favW * $src.Height / $src.Width)
$favX = [int]((48 - $favW) / 2)
$favY = [int]((48 - $favH) / 2)
$gFav.DrawImage($src, $favX, $favY, $favW, $favH)
$favBmp.Save((Join-Path $assetsDir "favicon.png"), [System.Drawing.Imaging.ImageFormat]::Png)

# Liberar recursos
$gIcon.Dispose()
$iconBmp.Dispose()
$gSplash.Dispose()
$splashBmp.Dispose()
$gFav.Dispose()
$favBmp.Dispose()
$src.Dispose()

Write-Output "Todos los iconos generados correctamente con el logo de la ANT."
