// Condivide le viste con l'app Windows, senza richiedere Android a chi usa il desktop.
export function android(file){
  file('Android/Android.csproj',`<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net11.0-android</TargetFramework>
    <OutputType>Exe</OutputType>
    <RootNamespace>AtlanteMaui</RootNamespace>
    <UseMaui>true</UseMaui>
    <SingleProject>true</SingleProject>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
    <SupportedOSPlatformVersion>24.0</SupportedOSPlatformVersion>
    <ApplicationTitle>Laboratorio MAUI</ApplicationTitle>
    <ApplicationId>it.prontuario.laboratorio</ApplicationId>
    <ApplicationDisplayVersion>1.0</ApplicationDisplayVersion>
    <ApplicationVersion>1</ApplicationVersion>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.Maui.Controls" Version="11.0.0" />
    <Compile Include="../App/Applicazione.cs" Link="Applicazione.cs" />
    <Compile Include="../App/Viste/*.xaml.cs" Link="Viste/%(Filename)%(Extension)" />
    <MauiXaml Include="../App/Viste/*.xaml" Link="Viste/%(Filename)%(Extension)" />
  </ItemGroup>
</Project>`)
  file('Android/MainActivity.cs',`using Android.App;
using Android.Content.PM;
namespace AtlanteMaui;

[Activity(Theme = "@style/Maui.MainTheme", MainLauncher = true,
    ConfigurationChanges = ConfigChanges.ScreenSize | ConfigChanges.Orientation |
        ConfigChanges.UiMode | ConfigChanges.ScreenLayout | ConfigChanges.SmallestScreenSize |
        ConfigChanges.Density)]
public class MainActivity : MauiAppCompatActivity { }`)
  file('Android/MainApplication.cs',`using Android.App;
using Android.Runtime;
namespace AtlanteMaui;

[Application]
public class MainApplication : MauiApplication
{
    public MainApplication(IntPtr handle, JniHandleOwnership ownership) : base(handle, ownership) { }
    protected override MauiApp CreateMauiApp() => MauiApp.CreateBuilder().UseMauiApp<Applicazione>().Build();
}`)
}
