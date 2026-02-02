FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["ScrumPoker.Api/ScrumPoker.Api.csproj", "ScrumPoker.Api/"]
COPY ["ScrumPoker.Application/ScrumPoker.Application.csproj", "ScrumPoker.Application/"]
COPY ["ScrumPoker.Domain/ScrumPoker.Domain.csproj", "ScrumPoker.Domain/"]
COPY ["ScrumPoker.Infrastructure/ScrumPoker.Infrastructure.csproj", "ScrumPoker.Infrastructure/"]

RUN dotnet restore "ScrumPoker.Api/ScrumPoker.Api.csproj"

COPY . .
WORKDIR "/src/ScrumPoker.Api"
RUN dotnet build "ScrumPoker.Api.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "ScrumPoker.Api.csproj" -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "ScrumPoker.Api.dll"]
