FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY . .
RUN dotnet restore Birthday.sln
RUN dotnet publish Web/Web.csproj --configuration Release --no-restore --output /out

FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY --from=build /out .
ENV ASPNETCORE_HTTP_PORTS=8080
ENV BirthdayDb=/data/party.db
EXPOSE 8080
ENTRYPOINT ["dotnet", "Web.dll"]
