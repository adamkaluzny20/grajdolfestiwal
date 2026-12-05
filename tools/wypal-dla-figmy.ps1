# Wypala maski CSS (ozdobniki, słoje, pagórki) do kolorowych PNG, bo Figma nie obsługuje masek.
# Użycie: powershell -ExecutionPolicy Bypass -File tools/wypal-dla-figmy.ps1 -root . -out figma-export/wypalone
param([string]$root, [string]$out)
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class Wypal {
  static byte[] Px(Bitmap b, out BitmapData d){ d = b.LockBits(new Rectangle(0,0,b.Width,b.Height), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb); var a = new byte[d.Stride*b.Height]; Marshal.Copy(d.Scan0,a,0,a.Length); return a; }
  // alfa maski: kanał alfa, a gdy maska jest nieprzezroczysta – jasność (biały = widoczny)
  static byte[] Alpha(Bitmap m){ BitmapData d; var a = Px(m,out d); m.UnlockBits(d); int n = m.Width*m.Height; bool useA=false; for(int i=0;i<n;i++) if(a[i*4+3]<250){useA=true;break;} var r=new byte[n]; for(int i=0;i<n;i++){ r[i]= useA ? a[i*4+3] : (byte)((a[i*4]+a[i*4+1]+a[i*4+2])/3);} return r; }
  public static void Kolor(string mask, string outp, int rgb){ using(var m=new Bitmap(mask)){ var al=Alpha(m); var o=new Bitmap(m.Width,m.Height,PixelFormat.Format32bppArgb); BitmapData d; var a=Px(o,out d); for(int i=0;i<al.Length;i++){ a[i*4]=(byte)(rgb&255); a[i*4+1]=(byte)((rgb>>8)&255); a[i*4+2]=(byte)((rgb>>16)&255); a[i*4+3]=al[i]; } Marshal.Copy(a,0,d.Scan0,a.Length); o.UnlockBits(d); o.Save(outp, ImageFormat.Png); o.Dispose(); } }
  public static void Zlacz(string img, string mask, string outp){ using(var m=new Bitmap(mask)) using(var src=new Bitmap(img)){ var al=Alpha(m); var o=new Bitmap(m.Width,m.Height,PixelFormat.Format32bppArgb); using(var g=Graphics.FromImage(o)) g.DrawImage(src,0,0,m.Width,m.Height); BitmapData d; var a=Px(o,out d); for(int i=0;i<al.Length;i++) a[i*4+3]=al[i]; Marshal.Copy(a,0,d.Scan0,a.Length); o.UnlockBits(d); o.Save(outp, ImageFormat.Png); o.Dispose(); } }
}
"@
$i = "$root\assets\img\2027"
$kol = @{ oliwka=0x8e8a5f; ciemna=0x5e5c2d; krem=0xede3b5; ochra=0xe6a312 }
foreach($k in $kol.Keys){ [Wypal]::Kolor("$i\ozdobnik-1.png","$out\orn1-$k.png",$kol[$k]); [Wypal]::Kolor("$i\ozdobnik-9.png","$out\orn9-$k.png",$kol[$k]) }
[Wypal]::Kolor("$i\sloje-pien.png","$out\sloje-krem.png",0xede3b5)
[Wypal]::Kolor("$i\sloje-labirynt.png","$out\labirynt-oliwka.png",0x8e8a5f)
foreach($h in 'ciemny','jasny','ochra'){ [Wypal]::Zlacz("$i\pagorek-$h.jpg","$i\pagorek-$h-maska.png","$out\pagorek-$h.png") }
Get-ChildItem $out | Select Name, Length | Format-Table -AutoSize | Out-String
