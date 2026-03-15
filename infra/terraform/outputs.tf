output "kong_public_ip" {
  value = azurerm_public_ip.kong.ip_address
}

output "resource_group_name" {
  value = azurerm_resource_group.co3404.name
}
