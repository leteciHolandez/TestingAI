FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Copy solution and project files
COPY ScrumPocker.sln ./
COPY src/ScrumPocker.Domain/ScrumPocker.Domain.csproj src/ScrumPocker.Domain/
COPY src/ScrumPocker.Application/ScrumPocker.Application.csproj src/ScrumPocker.Application/
COPY src/ScrumPocker.Infrastructure/ScrumPocker.Infrastructure.csproj src/ScrumPocker.Infrastructure/
COPY src/ScrumPocker.Api/ScrumPocker.Api.csproj src/ScrumPocker.Api/

# Restore dependencies
RUN dotnet restore src/ScrumPocker.Api/ScrumPocker.Api.csproj

# Copy source code
COPY src/ScrumPocker.Domain/ src/ScrumPocker.Domain/
COPY src/ScrumPocker.Application/ src/ScrumPocker.Application/
COPY src/ScrumPocker.Infrastructure/ src/ScrumPocker.Infrastructure/
COPY src/ScrumPocker.Api/ src/ScrumPocker.Api/

# Build and publish
WORKDIR /src/src/ScrumPocker.Api
RUN dotnet publish -c Release -o /app/publish

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "ScrumPocker.Api.dll"]
